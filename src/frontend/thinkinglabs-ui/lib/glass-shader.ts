/** The optics of the reeded glass, written in three.js' shading language (WebGPU, with WebGL 2 as fallback). */
import * as THREE from "three/webgpu";
import {
  Fn,
  If,
  abs,
  cos,
  exp,
  float,
  floor,
  fract,
  max,
  mix,
  sin,
  smoothstep,
  step,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from "three/tsl";
import type { LoadedScene } from "./glass-scenes.ts";

type Float = THREE.Node<"float">;
type Vec2 = THREE.Node<"vec2">;
type Vec3 = THREE.Node<"vec3">;
type Vec4 = THREE.Node<"vec4">;

const softLevel = ({ photo }: LoadedScene) =>
  Math.log2(Math.max(20, (photo.image as { width: number }).width) / 20);

/** Photo slot: textures and crop of the scene on show. */
function createSlot(scene: LoadedScene) {
  return {
    photo: texture(scene.photo),
    plate: texture(scene.plate),
    key: texture(scene.key),
    aspect: uniform(scene.aspect),
    focus: uniform(new THREE.Vector2(...scene.focus)),
    /** Mip level at which the photo is about 20 pixels wide. */
    softLevel: uniform(softLevel(scene)),
  };
}

/** Values the runtime changes between frames. Lengths are CSS pixels unless noted. */
export function createGlassUniforms(scene: LoadedScene, titleTexture: THREE.Texture) {
  const blank = new THREE.Texture();
  return {
    slot: createSlot(scene),
    /** Text at its place on the page: the title in red, small print in green. */
    title: texture(titleTexture),
    /** Last finished frame, and the frame before the current change of scene. */
    current: texture(blank),
    previous: texture(blank),
    size: uniform(new THREE.Vector2(1, 1)),
    /** Left edge of the pane now, and where it rests. */
    edge: uniform(1e4),
    rest: uniform(0),
    flute: uniform(24),
    /** Page scroll that the title has to follow, and progress through the page from 0 to 1. */
    scrollY: uniform(0),
    progress: uniform(0),
    /** 0 while the pane is open, 1 once it is a thin strip. */
    strip: uniform(0),
    /** Change of scene: progress, direction (0 left to right), and kind (1 only sharpens the preview). */
    turn: uniform(1),
    direction: uniform(0),
    sharpen: uniform(0),
    /** Pointer in the frame from the bottom left, 0 to 1, and how present it is. */
    pointer: uniform(new THREE.Vector2(0.5, 0.5)),
    presence: uniform(0),
    /** Title colour over the photo: 0 white, 1 ink. */
    ink: uniform(scene.bright ? 1 : 0),
    paper: uniform(new THREE.Color(1, 1, 1)),
    /** Photo brightness; lower in the dark theme. */
    gain: uniform(1),
  };
}

/** The set of values made by `createGlassUniforms`. */
export type GlassUniforms = ReturnType<typeof createGlassUniforms>;

/** Put a scene into the photo slot. */
export function fillSlot({ slot }: GlassUniforms, scene: LoadedScene): void {
  slot.photo.value = scene.photo;
  slot.plate.value = scene.plate;
  slot.key.value = scene.key;
  slot.aspect.value = scene.aspect;
  slot.focus.value.set(...scene.focus);
  slot.softLevel.value = softLevel(scene);
}

const PARALLAX = [-0.035, -0.022] as const;
const OVERSCAN = 0.94;
const LUMINANCE = [0.2126, 0.7152, 0.0722] as const;
/** Linear brightness allowed right behind the title: at most for white letters, at least for ink. */
const BRIGHTEST_UNDER_WHITE = 0.085;
const DARKEST_UNDER_INK = 0.36;
/** Mip levels at which the title blurs into soft patches, from the size of a letter to several lines. */
const HALO_LEVELS = [5, 6, 7] as const;

function fullscreen(fragment: () => Vec4): THREE.Mesh {
  const material = new THREE.NodeMaterial();
  material.fragmentNode = Fn(fragment)();
  material.depthTest = material.depthWrite = false;
  material.blending = THREE.NoBlending;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  return mesh;
}

/** Build the two passes: the photo behind the flutes, then the finished page background. */
export function createGlassPasses(u: GlassUniforms): { behind: THREE.Mesh; finish: THREE.Mesh } {
  const offset = u.pointer.sub(0.5).mul(vec2(...PARALLAX));

  /** Which flute a pixel is in, where in it (-1 to 1), and how strongly it bends. The pointer wipes flutes clear. */
  const flute = (p: Vec2) => {
    const x = p.x.mul(u.size.x);
    const local = x.sub(u.edge).div(u.flute);
    const centre = floor(local).add(0.5).mul(u.flute).add(u.edge);
    const aspect = u.size.x.div(u.size.y);
    const distance = centre.div(u.size.x).sub(u.pointer.x).mul(aspect);
    const power = exp(distance.mul(distance).mul(-34)).mul(u.presence).oneMinus();
    return { x, centre, t: fract(local).sub(0.5).mul(2), power };
  };
  const bend = (t: Float, power: Float) => t.add(t.mul(t).mul(t).mul(0.9)).mul(power);

  /** Frame position to photo position, like `object-fit: cover` with a little overscan for the parallax. */
  const place = (p: Vec2, aspect: Float): Vec2 => {
    const { aspect: photo, focus } = u.slot;
    const scale = vec2(aspect.div(photo).min(1), photo.div(aspect).min(1));
    return p
      .sub(0.5)
      .mul(OVERSCAN)
      .add(0.5)
      .mul(scale)
      .add(vec2(focus.x, focus.y.oneMinus()).mul(scale.oneMinus()));
  };

  /** Split a photo point into the back and front layers after parallax. */
  const split = (q: Vec2) => {
    const { key } = u.slot;
    const move = (depth: Float) => q.add(offset.mul(depth.sub(0.3)));
    const back = move(key.sample(q).level(float(2)).b).toVar();
    const guess = key.sample(q).level(float(1)).g;
    const front = move(key.sample(move(guess)).level(float(1)).g).toVar();
    return { back, front, covered: key.sample(back).level(float(3)).r, mask: key.sample(front).r };
  };
  const backColor = (at: Vec2, covered: Float): Vec3 =>
    mix(
      u.slot.photo.sample(at).level(float(1.2)),
      u.slot.plate.sample(at),
      smoothstep(0, 0.06, covered),
    ).rgb;

  /** Photo seen through the glass, with its brightness around the pixel in alpha. */
  const view = (p: Vec2, middle: Float, bent: Float): Vec4 => {
    const width = u.size.x.sub(u.rest);
    const aspect = width.div(u.size.y);
    /* As a strip the pane travels across the photo while you read. */
    const pan = (q: Vec2) =>
      vec2(mix(q.x, u.progress.mul(0.82).add(0.08).add(q.x.sub(1).mul(0.3)), u.strip), q.y);
    const at = (x: Float) => place(pan(vec2(x.sub(u.rest).div(width), p.y)), aspect);
    const through = (strength: number, spread: number) =>
      split(at(middle.add(bent.mul(u.flute.mul(strength)).mul(spread))));
    /* Near things bend little, far things a lot, and slightly more in blue than in red. */
    const near = through(0.5, 1);
    const red = through(3.5, 0.95);
    const blue = through(3.5, 1.05);
    const a = backColor(red.back, red.covered);
    const b = backColor(blue.back, blue.covered);
    const back = vec3(a.r, a.g.add(b.g).mul(0.5), b.b);
    const front = u.slot.photo.sample(near.front).rgb;
    const around = u.slot.photo.sample(at(middle)).level(u.slot.softLevel).rgb;
    return vec4(
      mix(back, front, smoothstep(0.12, 0.88, near.mask)).mul(u.gain),
      around.dot(vec3(...LUMINANCE)).mul(u.gain),
    );
  };
  const flip = (p: Vec2) => vec2(p.x, p.y.oneMinus());

  const behind = fullscreen(() => {
    const p = uv();
    const g = flute(p);
    const power = g.power.toVar();
    const out = vec4(1).toVar();
    If(g.x.greaterThan(u.edge.sub(1)), () => {
      /* On a change every flute turns like a slat, one after the other: old face out, new face in. */
      const across = g.centre.sub(u.edge).div(u.size.x.sub(u.edge)).clamp(0, 1);
      const delay = mix(across, across.oneMinus(), u.direction);
      const turned = smoothstep(0, 1, u.turn.mul(2.5).sub(delay.mul(1.5)).clamp(0, 1));
      const s = mix(turned, float(1), u.sharpen).toVar();
      const slat = cos(s.mul(Math.PI)).toVar();
      const isNew = step(slat, g.t).toVar();
      const squeeze = (t: Float) => t.mul(2).sub(1).clamp(-1, 1);
      const newT = squeeze(g.t.sub(slat).div(slat.oneMinus().max(0.001)));
      const oldT = squeeze(g.t.add(1).div(slat.add(1).max(0.001)));
      const t = mix(newT, g.t, u.sharpen).toVar();
      const x = g.centre.add(t.mul(u.flute).mul(0.5));
      const seen = view(p, mix(x, g.centre, power), bend(t, power)).toVar();

      /* Light on the glass: a bright crest left of the middle, darker valleys between flutes. */
      const color = seen.rgb.mul(1.12).toVar();
      const crest = exp(t.add(0.34).mul(t.add(0.34)).mul(-16));
      const valley = smoothstep(0.7, 1, abs(t));
      const relief = power.mul(0.85).add(0.15);
      color.mulAssign(float(1.06).sub(valley.mul(0.4).mul(relief)));
      const shine = crest.mul(0.05).mul(relief).mul(color.g.sqrt().mul(1.5).add(0.25));
      color.addAssign(vec3(0.75, 0.86, 1).mul(shine).mul(u.gain));
      out.assign(vec4(color, seen.a));

      If(u.turn.lessThan(1), () => {
        const oldX = g.centre.add(oldT.mul(u.flute).mul(0.5)).div(u.size.x);
        const old = u.previous.sample(flip(vec2(oldX, p.y)));
        const same = u.previous.sample(flip(p));
        const side = sin(s.mul(Math.PI));
        const rim = g.t.sub(slat).mul(5);
        const face = mix(
          old.rgb.mul(s.mul(0.55).oneMinus()),
          color.mul(s.mul(0.45).add(0.55)),
          isNew,
        ).add(exp(rim.mul(rim).negate()).mul(side).mul(0.1).mul(u.gain));
        const turning = vec4(face, mix(same.a, seen.a, s));
        const fading = mix(same, out, smoothstep(0, 1, u.turn));
        out.assign(mix(turning, fading, u.sharpen));
      });
    });
    return out;
  });

  const finish = fullscreen(() => {
    const p = uv();
    const g = flute(p);
    /* The pane's soft shadow on the paper. */
    const shade = exp(u.edge.sub(g.x).max(0).div(-22)).mul(0.08).oneMinus();
    const out = u.paper.mul(shade).toVar();
    If(g.x.greaterThanEqual(u.edge), () => {
      const seen = u.current.sample(flip(p));
      const color = seen.rgb.toVar();
      const titleX = mix(g.x, g.centre, g.power).add(bend(g.t, g.power).mul(u.flute).mul(0.3));
      const titleY = p.y.sub(u.scrollY.div(u.size.y));
      const bent = u.title.sample(vec2(titleX.div(u.size.x), titleY)).r;
      /* Light is mixed linearly here, which fattens white letters and thins dark ones. Even that out. */
      const print = u.title.sample(vec2(p.x, titleY)).g;
      const straight = mix(
        print.mul(print),
        print.oneMinus().mul(print.oneMinus()).oneMinus(),
        u.ink,
      );
      const letters = max(bent, straight).mul(step(0, titleY));
      /* Where the photo is too close to the letters it steps back softly around them. */
      const place = vec2(titleX.div(u.size.x), titleY.clamp(0, 1));
      const [near, wide, far] = HALO_LEVELS.map((level) =>
        u.title
          .sample(place)
          .level(float(level))
          .dot(vec4(1, 1, 0, 0)),
      );
      const halo = exp(near!.add(wide!).add(far!).mul(-12)).oneMinus();
      const light = max(seen.a, color.dot(vec3(...LUMINANCE)).mul(0.75));
      const dimmed = color.mul(float(BRIGHTEST_UNDER_WHITE).div(light.max(0.001)).min(1));
      const lift = float(DARKEST_UNDER_INK).sub(light).div(light.oneMinus().max(0.001)).max(0);
      const lifted = mix(color, vec3(1), lift);
      color.assign(mix(color, mix(dimmed, lifted, u.ink), halo));
      color.assign(mix(color, mix(vec3(1), vec3(0.004, 0.005, 0.007), u.ink), letters));
      out.assign(color);
    });
    return vec4(out, 1);
  });

  return { behind, finish };
}
