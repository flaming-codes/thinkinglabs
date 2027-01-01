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
const known: Record<string, { focus: number[]; ink?: boolean; exposure?: number }> = sceneData;
const PHOTO_WIDTH = 1600;

/** Asset path of a photo without its extension, such as `thoughts/my-slug`. */
export function sceneId(image: ImageMetadata): string {
  return keyBySource.get(image.src) ?? image.src;
}

/** Focal point of a photo, from the top left. */
export function sceneFocus(image: ImageMetadata): readonly [number, number] {
  const [x = 0.5, y = 0.5] = known[sceneId(image)]?.focus ?? [];
  return [x, y];
}

/** Whether ink reads better than white on the part of the photo that a title stands on. */
export function sceneIsBright(image: ImageMetadata): boolean {
  return known[sceneId(image)]?.ink ?? false;
}

/** Resolve the URLs the glass loads for a photo. Photos without layers are drawn flat. */
export async function resolveScene(image: ImageMetadata): Promise<GlassScene> {
  const id = sceneId(image);
  const { src } = await getImage({
    src: image,
    width: Math.min(PHOTO_WIDTH, image.width),
    format: "webp",
    quality: 78,
  });
  return {
    photo: src,
    plate: layers[`${ASSET_PREFIX}scenes/${id}-plate.webp`],
    key: layers[`${ASSET_PREFIX}scenes/${id}-key.webp`],
    focus: sceneFocus(image),
    bright: sceneIsBright(image),
    exposure: known[id]?.exposure ?? 1,
  };
}
