import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import { heroAssetKeyFromPath } from "../../../lib/hero-assets.ts";
import sceneData from "./scene-data.json";

/** Everything the reeded glass needs to draw one photo. Serialized into the page as JSON. */
export interface GlassScene {
  /** Photo URL. */
  readonly photo: string;
  /** Photo with its front layer filled in; absent when no layers were built for it. */
  readonly plate?: string | undefined;
  /** Mask and depth map; absent when no layers were built for it. */
  readonly key?: string | undefined;
  /** Focal point used when the frame crops the photo, from the top left. */
  readonly focus: readonly [number, number];
  /** How far the photo is enlarged around its focal point. */
  readonly zoom: number;
  /** Whether the title is set in ink instead of white over this photo. */
  readonly bright: boolean;
  /** Scales the light of the whole photo, so that the title stays readable on it. */
  readonly exposure: number;
}

const ASSET_PREFIX = "../../../assets/";
const photos = import.meta.glob<{ default: ImageMetadata }>(
  ["../../../assets/**/*.{avif,webp,png,jpg,jpeg}", "!../../../assets/scenes/**"],
  { eager: true },
);
const layers = import.meta.glob<string>("../../../assets/scenes/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const keyBySource = new Map(
  Object.entries(photos).flatMap(([path, module]) => {
    const key = heroAssetKeyFromPath(path, ASSET_PREFIX);
    return key ? [[module.default.src, key] as const] : [];
  }),
);
interface SceneSettings {
  focus?: number[];
  zoom?: number;
  ink?: boolean;
  exposure?: number;
}
const known: Record<string, SceneSettings & { wide?: SceneSettings }> = sceneData;
const PHOTO_WIDTH = 1600;
const WIDE_PHOTO_WIDTH = 2400;

/** Asset path of a photo without its extension, such as `thoughts/my-slug`. */
export function sceneId(image: ImageMetadata): string {
  return keyBySource.get(image.src) ?? image.src;
}

/** Crop and light of a photo. Across the whole screen some need other values than beside the paper. */
export function sceneSettings(image: ImageMetadata, wide = false) {
  const { wide: across, ...beside } = known[sceneId(image)] ?? {};
  const { focus, zoom = 1, ink = false, exposure = 1 } = { ...beside, ...(wide ? across : {}) };
  const [x = 0.5, y = 0.5] = focus ?? [];
  return { focus: [x, y] as const, zoom, bright: ink, exposure };
}

/** Resolve the URLs the glass loads for a photo. Photos without layers are drawn flat. */
export async function resolveScene(image: ImageMetadata, wide = false): Promise<GlassScene> {
  const id = sceneId(image);
  const { src } = await getImage({
    src: image,
    width: Math.min(wide ? WIDE_PHOTO_WIDTH : PHOTO_WIDTH, image.width),
    format: "webp",
    quality: 78,
  });
  return {
    photo: src,
    plate: layers[`${ASSET_PREFIX}scenes/${id}-plate.webp`],
    key: layers[`${ASSET_PREFIX}scenes/${id}-key.webp`],
    ...sceneSettings(image, wide),
  };
}
