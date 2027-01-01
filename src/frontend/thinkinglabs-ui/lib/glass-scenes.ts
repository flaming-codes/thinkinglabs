import * as THREE from "three/webgpu";
import type { GlassScene } from "./scenes.ts";

/** One photo and its layers on the GPU. */
export interface LoadedScene {
  readonly id: string;
  /** True for the tiny copy that stands in while the real photo loads. */
  readonly tiny: boolean;
  readonly photo: THREE.Texture;
  readonly plate: THREE.Texture;
  readonly key: THREE.Texture;
  readonly aspect: number;
  readonly focus: readonly [number, number];
  readonly zoom: number;
  readonly bright: boolean;
  readonly exposure: number;
}

const RETRIES = 3;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Decode off the main thread, and try again if the network drops the file. */
async function loadImage(src: string): Promise<HTMLImageElement> {
  for (let attempt = 0; ; attempt++) {
    try {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    } catch (error) {
      if (attempt === RETRIES) throw error;
      await wait(250 * 3 ** attempt);
    }
  }
}

function toTexture(source: HTMLImageElement | HTMLCanvasElement, color: boolean): THREE.Texture {
  const texture = new THREE.Texture(source);
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** A depth map for photos without layers: no front layer, everything at one middle depth. */
function flatKey(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 4;
  const context = canvas.getContext("2d");
  const middle = [0, 76, 76, 255];
  const pixels = Uint8ClampedArray.from({ length: 4 * 4 * 4 }, (_, i) => middle[i % 4] ?? 0);
  context?.putImageData(new ImageData(pixels, 4, 4), 0, 0);
  return canvas;
}

async function build(id: string, scene: GlassScene, tiny: boolean): Promise<LoadedScene> {
  const [photo, plate, key] = await Promise.all([
    loadImage(scene.photo),
    scene.plate && scene.key ? loadImage(scene.plate) : null,
    scene.plate && scene.key ? loadImage(scene.key) : null,
  ]);
  const photoTexture = toTexture(photo, true);
  return {
    id,
    tiny,
    photo: photoTexture,
    plate: plate ? toTexture(plate, true) : photoTexture,
    key: toTexture(key ?? flatKey(), false),
    aspect: photo.naturalWidth / photo.naturalHeight,
    focus: scene.focus,
    zoom: scene.zoom,
    bright: scene.bright,
    exposure: scene.exposure,
  };
}

/** Loads scenes once and remembers them. Tiny previews arrive first so a hover never waits. */
export class SceneStore {
  readonly #scenes: Record<string, GlassScene>;
  readonly #pending = new Map<string, Promise<LoadedScene>>();
  readonly #ready = new Map<string, LoadedScene>();
  readonly #tiny = new Map<string, LoadedScene>();

  constructor(scenes: Record<string, GlassScene>) {
    this.#scenes = scenes;
  }

  /** The best version available right now. */
  peek(id: string): LoadedScene | undefined {
    return this.#ready.get(id) ?? this.#tiny.get(id);
  }

  load(id: string): Promise<LoadedScene> {
    const running = this.#pending.get(id);
    if (running) return running;
    const scene = this.#scenes[id];
    if (!scene) return Promise.reject(new Error(`Unknown scene ${id}`));
    const next = build(id, scene, false).then(
      (loaded) => {
        this.#ready.set(id, loaded);
        return loaded;
      },
      (error: unknown) => {
        this.#pending.delete(id);
        throw error;
      },
    );
    this.#pending.set(id, next);
    return next;
  }

  async loadPreviews(ids: readonly string[]): Promise<void> {
    const { default: previews } = await import("./scene-previews.json");
    const table: Record<string, string[]> = previews;
    await Promise.all(
      ids.map(async (id) => {
        const scene = this.#scenes[id];
        const [photo, plate, key] = (table[id] ?? []).map(
          (base64) => `data:image/webp;base64,${base64}`,
        );
        if (!scene || !photo) return;
        this.#tiny.set(id, await build(id, { ...scene, photo, plate, key }, true));
      }),
    );
  }
}
