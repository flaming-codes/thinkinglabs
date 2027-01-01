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
const progress = (value: number) => uniform(value);
type Progress = ReturnType<typeof progress>;

/** Photo slot: textures and crop of the scene on show. */
function createSlot(scene: LoadedScene) {
  return {
    photo: texture(scene.photo),
    plate: texture(scene.plate),
    key: texture(scene.key),
    aspect: uniform(scene.aspect),
    focus: uniform(new THREE.Vector2(...scene.focus)),
    zoom: uniform(scene.zoom),
    exposure: uniform(scene.exposure),
  };
}

/** Values of the glass itself, shared by all photos behind it. Lengths are CSS pixels unless noted. */
export function createGlassUniforms() {
  return {
    /** Finished picture of the frame. */
    current: texture(new THREE.Texture()),
    size: uniform(new THREE.Vector2(1, 1)),
    flute: uniform(24),
    /** Pointer in the frame from the bottom left, 0 to 1, and how present it is. */
    pointer: uniform(new THREE.Vector2(0.5, 0.5)),
    presence: uniform(0),
    /** Photo brightness; lower in the dark theme. */
    gain: uniform(1),
  };
}

/** The set of values made by `createGlassUniforms`. */
export type GlassUniforms = ReturnType<typeof createGlassUniforms>;

/** One photo that turns in over whatever is below it. Several can be on their way at once. */
export interface GlassLayer {
  scene: LoadedScene;
  readonly slot: ReturnType<typeof createSlot>;
  /** Picture of the layers below. */
  readonly below: ReturnType<typeof texture>;
  /** Progress of the turn, direction (0 left to right), and kind (1 only sharpens the preview). */
  readonly turn: Progress;
  readonly direction: Progress;
  readonly sharpen: Progress;
  start: number;
  length: number;
  readonly mesh: THREE.Mesh;
}

/** Put a scene into the photo slot of a layer. */
export function fillLayer(layer: GlassLayer, scene: LoadedScene): void {
  const { slot } = layer;
  layer.scene = scene;
  slot.photo.value = scene.photo;
  slot.plate.value = scene.plate;
  slot.key.value = scene.key;
  slot.aspect.value = scene.aspect;
  slot.focus.value.set(...scene.focus);
  slot.zoom.value = scene.zoom;
  slot.exposure.value = scene.exposure;
}

const PARALLAX = [-0.035, -0.022] as const;
const OVERSCAN = 0.94;
/** How far a flute shifts distant parts of the photo, in flute widths. Near parts move less. */
const BEND = 2.1;
function fullscreen(fragment: () => Vec4): THREE.Mesh {
  const material = new THREE.NodeMaterial();
  material.fragmentNode = Fn(fragment)();
  material.depthTest = material.depthWrite = false;
  material.blending = THREE.NoBlending;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  return mesh;
}

const flip = (p: Vec2) => vec2(p.x, p.y.oneMinus());

/** Copies the finished picture to the screen. */
export function createScreenPass(u: GlassUniforms): THREE.Mesh {
  return fullscreen(() => vec4(u.current.sample(flip(uv())).rgb, 1));
}

/** Build a layer: a photo behind the flutes, and how it turns in over the layers below. */
export function createGlassLayer(u: GlassUniforms, scene: LoadedScene): GlassLayer {
  const slot = createSlot(scene);
  const below = texture(new THREE.Texture());
  const turn = progress(1);
  const direction = progress(0);
  const sharpen = progress(0);
  const offset = u.pointer.sub(0.5).mul(vec2(...PARALLAX));

  /** Which flute a pixel is in, where in it (-1 to 1), and how strongly it bends. The pointer wipes flutes clear. */
  const flute = (p: Vec2) => {
    const x = p.x.mul(u.size.x);
    const local = x.div(u.flute);
    const centre = floor(local).add(0.5).mul(u.flute);
    const aspect = u.size.x.div(u.size.y);
    const distance = centre.div(u.size.x).sub(u.pointer.x).mul(aspect);
    const power = exp(distance.mul(distance).mul(-34)).mul(u.presence).oneMinus();
    return { x, centre, t: fract(local).sub(0.5).mul(2), power };
  };
  const bend = (t: Float, power: Float) => t.add(t.mul(t).mul(t).mul(0.9)).mul(power);

  /** Frame position to photo position, like `object-fit: cover` with a little overscan for the parallax. */
  const place = (p: Vec2, aspect: Float): Vec2 => {
    const { aspect: photo, focus, zoom } = slot;
    const scale = vec2(aspect.div(photo).min(1), photo.div(aspect).min(1)).div(zoom);
    return p
      .sub(0.5)
      .mul(OVERSCAN)
      .add(0.5)
      .mul(scale)
      .add(vec2(focus.x, focus.y.oneMinus()).mul(scale.oneMinus()));
  };

  /** Split a photo point into the back and front layers after parallax. */
  const split = (q: Vec2) => {
    const { key } = slot;
    const move = (depth: Float) => q.add(offset.mul(depth.sub(0.3)));
    const back = move(key.sample(q).level(float(2)).b).toVar();
    const guess = key.sample(q).level(float(1)).g;
    const front = move(key.sample(move(guess)).level(float(1)).g).toVar();
    return { back, front, covered: key.sample(back).level(float(3)).r, mask: key.sample(front).r };
  };
  const backColor = (at: Vec2, covered: Float): Vec3 =>
    mix(
      slot.photo.sample(at).level(float(1.2)),
      slot.plate.sample(at),
      smoothstep(0, 0.06, covered),
    ).rgb;

  /** Photo seen through the glass. */
  const view = (p: Vec2, middle: Float, bent: Float): Vec3 => {
    const at = (x: Float) => place(vec2(x.div(u.size.x), p.y), u.size.x.div(u.size.y));
    const through = (strength: number, spread: number) =>
      split(at(middle.add(bent.mul(u.flute.mul(strength)).mul(spread))));
    /* Near things bend little, far things a lot, and slightly more in blue than in red. */
    const near = through(0.5, 1);
    const red = through(BEND, 0.96);
    const blue = through(BEND, 1.04);
    const a = backColor(red.back, red.covered);
    const b = backColor(blue.back, blue.covered);
    const back = vec3(a.r, a.g.add(b.g).mul(0.5), b.b);
    const front = slot.photo.sample(near.front).rgb;
    return mix(back, front, smoothstep(0.12, 0.88, near.mask))
      .mul(u.gain)
      .mul(slot.exposure);
  };

  const mesh = fullscreen(() => {
    const p = uv();
    const g = flute(p);
    const power = g.power.toVar();
    const out = vec4(1).toVar();
    /* On a change every flute turns like a slat, one after the other: old face out, new face in. */
    const across = g.centre.div(u.size.x).clamp(0, 1);
    const delay = mix(across, across.oneMinus(), direction);
    const turned = smoothstep(0, 1, turn.mul(2.5).sub(delay.mul(1.5)).clamp(0, 1));
    const s = mix(turned, float(1), sharpen).toVar();
    const slat = cos(s.mul(Math.PI)).toVar();
    const isNew = step(slat, g.t).toVar();
    const squeeze = (t: Float) => t.mul(2).sub(1).clamp(-1, 1);
    const newT = squeeze(g.t.sub(slat).div(slat.oneMinus().max(0.001)));
    const oldT = squeeze(g.t.add(1).div(slat.add(1).max(0.001)));
    const t = mix(newT, g.t, sharpen).toVar();
    const x = g.centre.add(t.mul(u.flute).mul(0.5));
    const seen = view(p, mix(x, g.centre, power), bend(t, power)).toVar();

    /* Light on the glass: a bright crest left of the middle, darker valleys between flutes. */
    const color = seen.mul(1.12).toVar();
    const crest = exp(t.add(0.34).mul(t.add(0.34)).mul(-16));
    const valley = smoothstep(0.7, 1, abs(t));
    const relief = power.mul(0.85).add(0.15);
    color.mulAssign(float(1.06).sub(valley.mul(0.3).mul(relief)));
    const shine = crest.mul(0.05).mul(relief).mul(color.g.sqrt().mul(1.5).add(0.25));
    color.addAssign(vec3(0.75, 0.86, 1).mul(shine).mul(u.gain));
    out.assign(vec4(color, 1));

    If(turn.lessThan(1), () => {
      const oldX = g.centre.add(oldT.mul(u.flute).mul(0.5)).div(u.size.x);
      const old = below.sample(flip(vec2(oldX, p.y)));
      const same = below.sample(flip(p));
      const side = sin(s.mul(Math.PI));
      const rim = g.t.sub(slat).mul(5);
      const face = mix(
        old.rgb.mul(s.mul(0.55).oneMinus()),
        color.mul(s.mul(0.45).add(0.55)),
        isNew,
      ).add(exp(rim.mul(rim).negate()).mul(side).mul(0.1).mul(u.gain));
      const turning = vec4(face, 1);
      const fading = mix(same, out, smoothstep(0, 1, turn));
      out.assign(mix(turning, fading, sharpen));
    });
    return out;
  });

  return { scene, slot, below, turn, direction, sharpen, start: 0, length: 1, mesh };
}
