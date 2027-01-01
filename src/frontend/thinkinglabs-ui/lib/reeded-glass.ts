/** The site's pane of reeded glass: one photo behind upright flutes that bend it like small lenses. */
/** The page works without it: the photo is a plain image and the title real text; this draws the live version over them. */
/** It steps back if the graphics device fails. Frames are drawn only while something moves, and nothing moves on its own. */
import * as THREE from "three/webgpu";
import { SceneStore } from "./glass-scenes.ts";
import {
  createGlassLayer,
  createGlassUniforms,
  createScreenPass,
  fillLayer,
  type GlassLayer,
} from "./glass-shader.ts";
import { GlassTitle } from "./glass-title.ts";
import type { GlassScene } from "./scenes.ts";

/** Data the page hands to the glass. */
export interface GlassConfig {
  readonly first: string;
  /** Scene to open with in the dark theme, when it differs. */
  readonly dark?: string | undefined;
  readonly scenes: Record<string, GlassScene>;
}

const TURN_MS = 480;
const SHARPEN_MS = 180;
/** A new photo sets off while earlier ones still turn, but never closer behind them than this. */
const FOLLOW_MS = 110;
const MAX_LAYERS = 6;
/** Matches the fade of the canvas in reeded.css. */
const FADE_MS = 220;
const HOVER_IN_MS = 20;
const HOVER_OUT_MS = 120;
const PHONE_WIDTH = 768;
const MAX_PIXEL_RATIO = 2;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Share of a distance to cover this frame so that motion looks the same at any frame rate. */
const follow = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);

/** Bring the glass on a page to life. Resolves once the first scene is set up. */
export async function mountReededGlass(root: HTMLElement, config: GlassConfig): Promise<void> {
  const canvas = root.querySelector("canvas");
  const pane = root.querySelector<HTMLElement>("[data-glass-pane]");
  const heading = document.querySelector<HTMLElement>("[data-glass-title]");
  const page = root.parentElement;
  if (!canvas || !pane) return;

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const home = (dark.matches && config.dark) || config.first;
  const store = new SceneStore(config.scenes);
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, alpha: false });
  const [first] = await Promise.all([store.load(home), renderer.init(), document.fonts.ready]);

  const title = heading && new GlassTitle(heading, pane);
  const u = createGlassUniforms();
  const screen = createScreenPass(u);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const createTarget = () =>
    new THREE.RenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const targets = [createTarget(), createTarget()] as const;
  let live = false;
  let frames = 0;
  let last = 0;
  let running = false;
  let failed = false;

  /* Bottom to top. Every layer turns in over the ones below, which carry on until it covers them. */
  const layers: [GlassLayer, ...GlassLayer[]] = [createGlassLayer(u, first)];
  const idle: GlassLayer[] = [];
  const topLayer = () => layers.at(-1) ?? layers[0];
  let wanted = home;
  let backwards = false;
  let lastStart = -FOLLOW_MS;
  let ink = first.bright ? 1 : 0;
  let visible = true;

  const pointer = new THREE.Vector2(0.5, 0.5);
  let present = 0;

  const measure = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO));
    renderer.setSize(width, height, false);
    for (const target of targets) target.setSize(canvas.width, canvas.height);
    u.size.value.set(width, height);
    /* Whole flutes only, so that the glass ends cleanly on both sides. */
    u.flute.value = width / Math.round(width / (innerWidth < PHONE_WIDTH ? 16 : 24));
    u.gain.value =
      Number.parseFloat(getComputedStyle(root).getPropertyValue("--tl-glass-gain")) || 1;
    title?.measure();
    wake();
  };

  /** Send the wanted photo on its way if it is not yet. True while that has to wait for a later frame. */
  const pick = (now: number): boolean => {
    const best = store.peek(wanted);
    const top = topLayer();
    if (!best) return false;
    const sharpen = top.scene.id === wanted;
    if (sharpen && (best.tiny || !top.scene.tiny)) return false;
    if (sharpen ? top.turn.value < 1 : now - lastStart < FOLLOW_MS && !calm.matches) return true;
    const layer =
      idle.pop() ?? (layers.length < MAX_LAYERS ? createGlassLayer(u, best) : undefined);
    if (!layer) return true;
    fillLayer(layer, best);
    layer.turn.value = 0;
    layer.direction.value = backwards ? 1 : 0;
    layer.sharpen.value = sharpen ? 1 : 0;
    layer.start = now;
    layer.length = calm.matches ? 1 : sharpen ? SHARPEN_MS : TURN_MS;
    layers.push(layer);
    if (!sharpen) lastStart = now;
    return false;
  };
  const show = (id: string, back: boolean) => {
    if (id === wanted) return;
    wanted = id;
    backwards = back;
    wake();
    store.load(id).then(wake, () => {});
  };

  const stop = () => {
    running = false;
    void renderer.setAnimationLoop(null);
  };
  /** Hand the page back to the plain image and text. */
  const fail = (error: unknown) => {
    if (failed) return;
    failed = true;
    stop();
    root.classList.remove("is-live");
    title?.remove();
    page?.style.removeProperty("--tl-title-over");
    document.documentElement.removeAttribute("data-glass");
    console.warn("Reeded glass is off:", error);
  };

  /** Once the live picture has faded in, the page stops drawing the letters under it. */
  const handOver = () => {
    if (failed || !root.isConnected) return;
    document.documentElement.dataset["glass"] = "live";
    title?.show();
    wake();
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    let moving = false;

    /* Pointer: a gentle parallax, and clear glass around it. */
    const k = calm.matches ? 1 : follow(5, dt);
    const at = u.pointer.value;
    at.lerp(calm.matches ? new THREE.Vector2(0.5, 0.5) : pointer, k);
    const goal = calm.matches ? 0 : present;
    u.presence.value += (goal - u.presence.value) * (calm.matches ? 1 : follow(3, dt));
    if (at.distanceTo(pointer) > 0.0005 && !calm.matches) moving = true;
    if (Math.abs(goal - u.presence.value) > 0.002) moving = true;

    /* Photos on their way. One that has arrived hides all below it. */
    if (pick(now)) moving = true;
    for (const layer of layers) {
      if (layer.turn.value === 1) continue;
      layer.turn.value = clamp((now - layer.start) / layer.length);
      moving = true;
    }
    const arrived = layers.findLastIndex((layer) => layer.turn.value === 1);
    if (arrived > 0) idle.push(...layers.splice(0, arrived));

    /* The title changes between white and ink along with the photo. */
    const top = topLayer();
    const goalInk = top.scene.bright ? 1 : 0;
    if (ink !== goalInk) {
      ink += (goalInk - ink) * (top.turn.value === 1 ? 1 : follow(14, dt));
      page?.style.setProperty(
        "--tl-title-over",
        `color-mix(in srgb, var(--tl-media-ink-dark) ${(ink * 100).toFixed(1)}%, var(--tl-media-ink))`,
      );
    }

    if (visible) {
      layers.forEach((layer, i) => {
        layer.below.value = targets[i % 2 ? 0 : 1].texture;
        renderer.setRenderTarget(targets[i % 2 ? 1 : 0]);
        renderer.render(layer.mesh, camera);
      });
      u.current.value = targets[layers.length % 2 ? 0 : 1].texture;
      renderer.setRenderTarget(null);
      renderer.render(screen, camera);
      const light = { pointer: at.x, presence: u.presence.value };
      title?.draw({ ...light, flute: u.flute.value, ink });
    }

    /* Pipelines may still be compiling during the first frames, so keep the plain image until then. */
    if (!live) {
      moving = true;
      if (++frames === 3) {
        live = true;
        root.classList.add("is-live");
        window.setTimeout(handOver, calm.matches ? 0 : FADE_MS);
      }
    }
    if (!moving) stop();
  };

  const safeFrame = (now: number) => {
    try {
      frame(now);
    } catch (error) {
      fail(error);
    }
  };
  function wake() {
    if (running || failed) return;
    running = true;
    last = 0;
    void renderer.setAnimationLoop(safeFrame);
  }

  renderer.onDeviceLost = (info) => fail(info.message);
  measure();

  new ResizeObserver(measure).observe(canvas);
  if (heading) new ResizeObserver(measure).observe(heading);
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) wake();
  }).observe(canvas);
  addEventListener("pageshow", wake);
  for (const query of [calm, dark]) query.addEventListener("change", measure);
  if (config.dark)
    dark.addEventListener("change", () =>
      show((dark.matches && config.dark) || config.first, false),
    );
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch" || calm.matches) return;
      const box = canvas.getBoundingClientRect();
      pointer.set(
        clamp((event.clientX - box.left) / box.width),
        clamp(1 - (event.clientY - box.top) / box.height),
      );
      const inside = event.clientX >= box.left && event.clientX <= box.right;
      present = inside && event.clientY >= box.top && event.clientY <= box.bottom ? 1 : 0;
      wake();
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => {
    present = 0;
    pointer.set(0.5, 0.5);
    wake();
  });

  /* Pointing at or focusing a link shows the photo of the page it leads to. */
  const links = Array.from(document.querySelectorAll<HTMLElement>("[data-glass-scene]"));
  let timer = 0;
  const enter = (link: HTMLElement, delay: number) => {
    clearTimeout(timer);
    const id = link.dataset["glassScene"];
    if (id) timer = window.setTimeout(() => show(id, false), delay);
  };
  const leave = () => {
    clearTimeout(timer);
    timer = window.setTimeout(
      () => show((dark.matches && config.dark) || config.first, true),
      HOVER_OUT_MS,
    );
  };
  for (const link of links) {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") enter(link, HOVER_IN_MS);
    });
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) enter(link, 0);
    });
    link.addEventListener("pointerleave", leave);
    link.addEventListener("blur", leave);
  }
  if (links.length === 0 || !matchMedia("(hover: hover)").matches) return;
  const ids = [...new Set(links.map((link) => link.dataset["glassScene"] ?? ""))].filter(Boolean);
  await store.loadPreviews([...ids, config.first]);
  wake();
  /* Get layers for overlapping changes ready ahead of time, so that the first ones do not stutter. */
  while (layers.length + idle.length < MAX_LAYERS) {
    const layer = createGlassLayer(u, first);
    renderer.setRenderTarget(targets[1]);
    renderer.render(layer.mesh, camera);
    renderer.setRenderTarget(null);
    idle.push(layer);
    await new Promise((done) => setTimeout(done, 24));
  }
  /* Then the full photos, two at a time and uploaded between frames. */
  const queue = ids.values();
  const loadNext = async () => {
    for (const id of queue) {
      try {
        const scene = await store.load(id);
        for (const map of [scene.photo, scene.plate, scene.key]) {
          renderer.initTexture(map);
          await new Promise((done) => setTimeout(done, 24));
        }
      } catch {
        /* The preview stays; pointing at the link tries again. */
      }
    }
  };
  await Promise.all([loadNext(), loadNext()]);
}
