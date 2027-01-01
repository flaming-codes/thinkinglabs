// Builds the layers behind the reeded glass for the photos listed in recipes.json.
//
//   pnpm scenes            every recipe
//   pnpm scenes hero error only these photos (asset path under src/assets, no extension)
//
// Per photo it writes, next to each other under src/assets/scenes/:
//   <photo>-plate.webp  the photo with its front layer filled in from the surroundings
//   <photo>-key.webp    red: front layer mask, green: front depth, blue: back depth
// and refreshes scene-data.json (focus, tone) and scene-previews.json (tiny copies for instant hovers).
// The masks come from Apple's Vision framework, so this step needs a Mac. Its output is committed.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const assets = join(root, "src/assets");
const out = join(assets, "scenes");
const data = join(root, "src/frontend/thinkinglabs-ui/lib");
const recipes = JSON.parse(readFileSync(join(here, "recipes.json"), "utf8"));
const only = process.argv.slice(2);
const EXTENSIONS = ["avif", "webp", "png", "jpg", "jpeg"];
const WORK_SIZE = 1100;

const step = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Three passes of a box blur, close enough to a Gaussian. Pixels outside the frame are ignored. */
function blur(source, w, h, radius) {
  let a = Float32Array.from(source);
  const b = new Float32Array(w * h);
  const pass = (from, to, lines, length, at) => {
    for (let line = 0; line < lines; line++) {
      let sum = 0;
      let count = 0;
      for (let i = -radius; i < length; i++) {
        if (i + radius < length) {
          sum += from[at(line, i + radius)];
          count++;
        }
        if (i - radius - 1 >= 0) {
          sum -= from[at(line, i - radius - 1)];
          count--;
        }
        if (i >= 0) to[at(line, i)] = sum / count;
      }
    }
  };
  for (let k = 0; k < 3; k++) {
    pass(a, b, h, w, (y, x) => y * w + x);
    pass(b, a, w, h, (x, y) => y * w + x);
  }
  return a;
}

const photoPath = (key) => {
  const extension = EXTENSIONS.find((ext) => existsSync(join(assets, `${key}.${ext}`)));
  if (!extension) throw new Error(`No photo for "${key}" in src/assets`);
  return join(assets, `${key}.${extension}`);
};

/** Follow the strongest dark-below-bright edge near a rough line, as one connected path. */
function traceRidge(light, w, h, guide, band) {
  const reach = Math.round(band * h);
  const size = 2 * reach + 1;
  const soft = blur(light, w, h, 1);
  const at = (x, y) => soft[Math.min(h - 1, Math.max(0, y)) * w + x];
  const back = [];
  let previous = new Float32Array(size);
  for (let x = 0; x < w; x++) {
    const centre = Math.round(guide(x));
    const shift = x ? centre - Math.round(guide(x - 1)) : 0;
    const cost = new Float32Array(size);
    const from = new Int16Array(size);
    for (let j = 0; j < size; j++) {
      const y = centre - reach + j;
      const local = -(at(x, y - 3) - at(x, y + 3)) + (Math.abs(j - reach) / reach) * 6;
      let best = x ? Number.POSITIVE_INFINITY : 0;
      let index = j;
      if (x) {
        const last = Math.min(size - 1, j + 8 + shift);
        for (let q = Math.max(0, j - 8 + shift); q <= last; q++) {
          const value = previous[q] + Math.abs(q - shift - j) * 0.5;
          if (value < best) {
            best = value;
            index = q;
          }
        }
        if (!Number.isFinite(best)) best = previous[j] + 60;
      }
      cost[j] = best + local;
      from[j] = index;
    }
    back.push(from);
    previous = cost;
  }
  const edge = new Float32Array(w);
  let j = previous.indexOf(Math.min(...previous));
  for (let x = w - 1; x >= 0; x--) {
    edge[x] = Math.round(guide(x)) - reach + j;
    j = back[x][j];
  }
  return edge;
}

async function buildLayers(key, recipe, masks) {
  const photo = photoPath(key);
  const meta = await sharp(photo).metadata();
  const scale = Math.min(1, WORK_SIZE / Math.max(meta.width, meta.height));
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);
  const n = w * h;
  const rgb = await sharp(photo)
    .resize(w, h, { fit: "fill" })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer();
  const light = Float32Array.from(
    { length: n },
    (_, i) => 0.2126 * rgb[i * 3] + 0.7152 * rgb[i * 3 + 1] + 0.0722 * rgb[i * 3 + 2],
  );

  // People and objects.
  let figure = new Float32Array(n);
  for (const mask of recipe.masks ?? []) {
    const { data: pixels, info } = await sharp(join(masks, `${basename(key)}-${mask}.png`))
      .resize(w, h, { fit: "fill" })
      .toColourspace("b-w")
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 0; i < n; i++)
      figure[i] = Math.max(figure[i], step(0.12, 0.8, pixels[i * info.channels] / 255));
  }
  if (recipe.dark) {
    // A small dark figure in front of an even background, inside a box.
    const [x0, y0, x1, y1] = recipe.dark;
    const around = blur(light, w, h, 18);
    for (let i = 0; i < n; i++) {
      const u = (i % w) / w;
      const v = Math.floor(i / w) / h;
      const inside =
        step(x0, x0 + 0.02, u) *
        step(x1, x1 - 0.02, u) *
        step(y0, y0 + 0.01, v) *
        step(y1, y1 - 0.01, v);
      figure[i] = inside * step(4, 13, around[i] - light[i]);
    }
    figure = blur(figure, w, h, 1).map((v) => step(0.2, 0.6, v));
  }

  // Land: everything below a ridge that is traced, or below a soft line.
  const land = new Float32Array(n);
  const line = recipe.ridge ?? recipe.line;
  let ramp = null;
  if (line) {
    const guide = (x) => {
      const u = x / w;
      const i = Math.max(
        1,
        line.findIndex(([px]) => px >= u),
      );
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      return (ay + ((by - ay) * (u - ax)) / (bx - ax || 1e-6)) * h;
    };
    const edge = recipe.ridge
      ? traceRidge(light, w, h, guide, recipe.band)
      : Float32Array.from({ length: w }, (_, x) => guide(x));
    const soft = recipe.soft ?? 1;
    for (let i = 0; i < n; i++) {
      const grain = recipe.line ? ((light[i] - 90) / 255) * soft * 0.6 : 0;
      land[i] = step(-soft, soft, Math.floor(i / w) - edge[i % w] + grain);
    }
    ramp = blur(
      Float32Array.from({ length: w * 8 }, (_, i) => edge[i % w]),
      w,
      8,
      40,
    ).slice(w * 4, w * 5);
  }

  // Depth: figures are flat cards, land rises from its edge to the bottom of the frame.
  const front = new Float32Array(n);
  const frontDepth = new Float32Array(n);
  const backDepth = new Float32Array(n);
  const horizon = (recipe.horizon ?? 0.5) * h;
  for (let i = 0; i < n; i++) {
    const y = Math.floor(i / w);
    front[i] = Math.max(figure[i], land[i]);
    if (ramp) {
      const t = Math.max(0, (y - ramp[i % w]) / (h - ramp[i % w] + 1));
      const ground = 0.26 + 0.5 * t ** 1.2;
      frontDepth[i] = ground * (1 - figure[i]) + Math.max(0.8, ground) * figure[i];
      backDepth[i] = 0.04;
    } else {
      frontDepth[i] = 0.8;
      backDepth[i] = 0.06 + 0.5 * Math.max(0, (y - horizon) / (h - horizon)) ** 1.1;
    }
  }
  const smoothFront = blur(frontDepth, w, h, 3);
  const smoothBack = blur(backDepth, w, h, 4);
  const keyPixels = Buffer.alloc(n * 3);
  for (let i = 0; i < n; i++) {
    keyPixels[i * 3] = Math.round((front[i] * 255) / 5) * 5;
    keyPixels[i * 3 + 1] = Math.round(smoothFront[i] * 63) * 4;
    keyPixels[i * 3 + 2] = Math.round(smoothBack[i] * 63) * 4;
  }
  mkdirSync(dirname(join(out, key)), { recursive: true });
  await sharp(keyPixels, { raw: { width: w, height: h, channels: 3 } })
    .webp({ lossless: true, effort: 5 })
    .toFile(join(out, `${key}-key.webp`));

  // Plate: fill the hole left by the front layer with ever wider averages of what surrounds it.
  const hole = blur(front, w, h, 4).map((v) => (v > 0.02 ? 1 : 0));
  const keep = hole.map((v) => 1 - v);
  const channels = [0, 1, 2].map((c) => Float32Array.from({ length: n }, (_, i) => rgb[i * 3 + c]));
  const fill = [0, 1, 2].map(() => new Float32Array(n));
  const weights = new Float32Array(n);
  for (const radius of [3, 8, 20, 50, 110]) {
    const share = blur(keep, w, h, radius);
    const gain = 1 / radius ** 2;
    channels.forEach((channel, c) => {
      const spread = blur(
        channel.map((v, i) => v * keep[i]),
        w,
        h,
        radius,
      );
      for (let i = 0; i < n; i++) if (share[i] > 0.004) fill[c][i] += spread[i] * gain;
    });
    for (let i = 0; i < n; i++) if (share[i] > 0.004) weights[i] += share[i] * gain;
  }
  const seam = blur(hole, w, h, 2);
  const plate = Buffer.alloc(n * 3);
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 3; c++) {
      const filled = weights[i] ? fill[c][i] / weights[i] : channels[c][i];
      const value = channels[c][i] * (1 - seam[i]) + filled * seam[i];
      plate[i * 3 + c] = Math.max(0, Math.min(255, value));
    }
  await sharp(plate, { raw: { width: w, height: h, channels: 3 } })
    .resize(800, 800, { fit: "inside" })
    .webp({ quality: 72 })
    .toFile(join(out, `${key}-plate.webp`));
}

const tiny = async (file, quality) =>
  (await sharp(file).resize(64).webp({ quality, effort: 6 }).toBuffer()).toString("base64");

/** Where titles stand on the glass: shape of the pane, then the spot in it (left, right, top, bottom). */
const TITLE_SPOTS = [
  [0.8, 0.86, 1, 0.44, 0.56],
  [1.2, 0.88, 1, 0.44, 0.56],
  [0.8, 0, 0.12, 0.44, 0.56],
  [0.85, 0.02, 0.4, 0.87, 0.97],
  [0.53, 0.02, 0.75, 0.9, 0.98],
];

/** Average brightness (linear light) of the darkest spot of the photo that a title can stand on. */
async function tone(key, [fx, fy]) {
  const { data: p, info } = await sharp(photoPath(key))
    .resize(480)
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels } = info;
  const linear = (v) => (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const spots = TITLE_SPOTS.map(([aspect, x0, x1, y0, y1]) => {
    const [cw, ch] = [Math.min(w, h * aspect), Math.min(h, w / aspect)];
    const [left, top] = [(w - cw) * fx, (h - ch) * fy];
    let sum = 0;
    let count = 0;
    for (let y = Math.floor(top + ch * y0); y < Math.min(h, top + ch * y1); y++)
      for (let x = Math.floor(left + cw * x0); x < Math.min(w, left + cw * x1); x++) {
        const i = (y * w + x) * channels;
        sum += 0.2126 * linear(p[i]) + 0.7152 * linear(p[i + 1]) + 0.0722 * linear(p[i + 2]);
        count++;
      }
    return sum / count;
  });
  return Number(Math.min(...spots).toFixed(3));
}

const wanted = Object.entries(recipes).filter(([key]) => !only.length || only.includes(key));
const unknown = only.filter((key) => !(key in recipes));
if (unknown.length) throw new Error(`No recipe for: ${unknown.join(", ")}`);

const temporary = mkdtempSync(join(tmpdir(), "scenes-"));
try {
  const cut = wanted.filter(([, recipe]) => recipe.masks && !recipe.handmade);
  if (cut.length) {
    const files = await Promise.all(
      cut.map(async ([key]) => {
        const file = join(temporary, `${basename(key)}.png`);
        await sharp(photoPath(key))
          .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
          .png()
          .toFile(file);
        return file;
      }),
    );
    execFileSync("swift", [join(here, "masks.swift"), temporary, ...files], { stdio: "inherit" });
  }
  for (const [key, recipe] of wanted) {
    // The first photo's layers were retouched by hand; only its tone and previews are refreshed.
    if (!recipe.handmade) await buildLayers(key, recipe, temporary);
    console.log(`scene ${key}`);
  }
} finally {
  rmSync(temporary, { recursive: true, force: true });
}

const dataFile = join(data, "scene-data.json");
const previewFile = join(data, "scene-previews.json");
const sceneData = existsSync(dataFile) ? JSON.parse(readFileSync(dataFile, "utf8")) : {};
const previews = existsSync(previewFile) ? JSON.parse(readFileSync(previewFile, "utf8")) : {};
await Promise.all(
  wanted.map(async ([key, recipe]) => {
    sceneData[key] = { focus: recipe.focus, tone: await tone(key, recipe.focus) };
    previews[key] = [
      await tiny(photoPath(key), 62),
      await tiny(join(out, `${key}-plate.webp`), 50),
      await tiny(join(out, `${key}-key.webp`), 80),
    ];
  }),
);
const sorted = (value) =>
  Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(dataFile, `${JSON.stringify(sorted(sceneData), null, 2)}\n`);
writeFileSync(previewFile, `${JSON.stringify(sorted(previews), null, 2)}\n`);
