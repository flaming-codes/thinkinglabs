/** The site's pane of reeded glass: one photo behind upright flutes that bend it like small lenses. */
/** The page works without it: the photo is a plain image and the title real text; this draws the live version over them. */
/** It steps back if the graphics device fails. Frames are drawn only while something moves, and nothing moves on its own. */
import * as THREE from "three/webgpu";
import { type LoadedScene, SceneStore } from "./glass-scenes.ts";
import { createGlassPasses, createGlassUniforms, fillSlot } from "./glass-shader.ts";
import type { GlassScene } from "./scenes.ts";

/** Data the page hands to the glass. */
export interface GlassConfig {
  readonly first: string;
  /** Scene to open with in the dark theme, when it differs. */
  readonly dark?: string | undefined;
  readonly scenes: Record<string, GlassScene>;
}

const TURN_MS = 1150;
const SHARPEN_MS = 380;
const HOVER_IN_MS = 60;
const HOVER_OUT_MS = 260;
const PHONE_WIDTH = 768;
const MAX_PIXEL_RATIO = 2;
/** Part of the first screen, in viewport heights, over which the pane slides away on reading pages. */
const DOOR_LENGTH = 0.3;
const DOOR_LENGTH_PHONE = 0.22;

const ease = (value: number) => {
  const v = Math.min(1, Math.max(0, value));
  return v * v * (3 - 2 * v);
};
/** Share of a distance to cover this frame so that motion looks the same at any frame rate. */
const follow = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);

/** Bring the glass on a page to life. Resolves once the first scene is set up. */
export async function mountReededGlass(root: HTMLElement, config: GlassConfig): Promise<void> {
  const canvas = root.querySelector("canvas");
  const pane = root.querySelector<HTMLElement>("[data-glass-pane]");
  /* Text that crosses the edge: the title bends with the flutes, small print stays straight to be readable. */
  const texts = Array.from(
    document.querySelectorAll<HTMLElement>("[data-glass-title], [data-glass-note]"),
    (element) => ({ element, bends: element.hasAttribute("data-glass-title"), right: 0 }),
  );
  if (!canvas || !pane) return;

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const home = (dark.matches && config.dark) || config.first;
  const store = new SceneStore(config.scenes);
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, alpha: false });
  const [first] = await Promise.all([store.load(home), renderer.init(), document.fonts.ready]);

  const titleCanvas = document.createElement("canvas");
  titleCanvas.width = titleCanvas.height = 4;
  const titleTexture = new THREE.CanvasTexture(titleCanvas);
  titleTexture.colorSpace = THREE.NoColorSpace;

  const u = createGlassUniforms(first, titleTexture);
  const { behind, finish } = createGlassPasses(u);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const createTarget = () =>
    new THREE.RenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  let target = createTarget();
  let spare = createTarget();

  let width = 0;
  let height = 0;
  let thin = 0;
  let edge = 0;
  let opens = false;
  let fixed = false;
  let scroll = 0;
  let live = false;
  let frames = 0;
  let last = 0;
  let running = false;
  let failed = false;

  let shown: LoadedScene = first;
  let wanted = home;
  let sharper: LoadedScene | null = null;
  let turnStart = 0;
  let turnLength = 1;

  const pointer = new THREE.Vector2(0.5, 0.5);
  let present = 0;

  /** Copy the text into a texture, letter by letter at its measured place, for the part under the glass. */
  const drawTexts = () => {
    const context = titleCanvas.getContext("2d");
    if (!texts.length || !context) return;
    const scale = Math.min(2.5, 3600 / width);
    titleCanvas.width = Math.round(width * scale);
    titleCanvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.fillStyle = "black";
    context.fillRect(0, 0, width, height);
    const top = canvas.getBoundingClientRect().top + (fixed ? -scrollY : 0);
    const range = document.createRange();
    for (const item of texts) {
      const style = getComputedStyle(item.element);
      context.fillStyle = item.bends ? "red" : "lime";
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const ascent = context.measureText("x").fontBoundingBoxAscent;
      const walker = document.createTreeWalker(item.element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode;
        const letters = text.textContent ?? "";
        for (let i = 0; i < letters.length; i++) {
          const letter = letters.charAt(i);
          if (!letter.trim()) continue;
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          const box = range.getClientRects()[0];
          if (box) context.fillText(letter, box.left, box.top - top + ascent);
        }
      }
      item.right = item.element.getBoundingClientRect().right;
    }
    titleTexture.dispose();
    titleTexture.needsUpdate = true;
  };

  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const phone = width < PHONE_WIDTH;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO));
    renderer.setSize(width, height, false);
    target.setSize(canvas.width, canvas.height);
    spare.setSize(canvas.width, canvas.height);
    u.turn.value = 1;
    const style = getComputedStyle(root);
    fixed = style.position === "fixed";
    opens = fixed && style.getPropertyValue("--tl-glass-opens").trim() === "1";
    const strip = Number.parseFloat(style.getPropertyValue("--tl-glass-strip")) || 0;
    const rest = pane.getBoundingClientRect().left;
    thin = strip ? width - strip : width + 90;
    if (!live) edge = rest;
    u.size.value.set(width, height);
    u.rest.value = rest;
    u.flute.value = phone ? 16 : 24;
    u.paper.value.setStyle(getComputedStyle(document.body).backgroundColor);
    u.gain.value = Number.parseFloat(style.getPropertyValue("--tl-glass-gain")) || 1;
    drawTexts();
    wake();
  };

  const startTurn = (scene: LoadedScene, sharpen: boolean, now: number) => {
    [target, spare] = [spare, target];
    u.previous.value = spare.texture;
    fillSlot(u, scene);
    shown = scene;
    sharper = null;
    u.sharpen.value = sharpen ? 1 : 0;
    u.turn.value = 0;
    turnStart = now;
    turnLength = calm.matches ? 1 : sharpen ? SHARPEN_MS : TURN_MS;
    wake();
  };
  const pick = () => {
    const best = store.peek(wanted);
    if (!best) return;
    if (shown.id !== wanted) startTurn(best, false, performance.now());
    else if (shown.tiny && !best.tiny) {
      sharper = best;
      wake();
    }
  };
  const show = (id: string, backwards: boolean) => {
    if (id === wanted) return;
    wanted = id;
    u.direction.value = backwards ? 1 : 0;
    pick();
    store.load(id).then(
      () => id === wanted && pick(),
      () => {},
    );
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
    for (const { element } of texts) element.style.clipPath = "";
    document.documentElement.removeAttribute("data-glass");
    console.warn("Reeded glass is off:", error);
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

    /* Scroll: on reading pages the pane slides aside and stays as a strip. */
    const wantedScroll = scrollY / Math.max(1, innerHeight);
    scroll += (wantedScroll - scroll) * (calm.matches ? 1 : follow(14, dt));
    if (Math.abs(wantedScroll - scroll) > 0.0005) moving = true;
    else scroll = wantedScroll;
    const door = opens ? ease(scroll / (width < PHONE_WIDTH ? DOOR_LENGTH_PHONE : DOOR_LENGTH)) : 0;
    const goalEdge = u.rest.value + (thin - u.rest.value) * door;
    edge += (goalEdge - edge) * (calm.matches ? 1 : follow(30, dt));
    if (Math.abs(goalEdge - edge) > 0.3) moving = true;
    else edge = goalEdge;
    u.edge.value = edge;
    u.strip.value = ease((door - 0.55) / 0.45);
    u.scrollY.value = fixed ? scrollY : 0;
    u.progress.value = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);

    /* Change of scene. */
    if (u.turn.value < 1) {
      u.turn.value = Math.min(1, (now - turnStart) / turnLength);
      moving = true;
    }
    const ink = shown.bright ? 1 : 0;
    u.ink.value += (ink - u.ink.value) * (u.turn.value === 1 ? 1 : follow(6, dt));
    if (sharper && u.turn.value === 1) startTurn(sharper, true, now);

    const visible = edge < width && canvas.getBoundingClientRect().bottom > 0;
    canvas.style.visibility = visible ? "" : "hidden";
    if (visible) {
      u.current.value = target.texture;
      renderer.setRenderTarget(target);
      renderer.render(behind, camera);
      renderer.setRenderTarget(null);
      renderer.render(finish, camera);
    }
    if (live)
      for (const { element, right } of texts)
        element.style.clipPath = `inset(-20% ${Math.max(-40, right - edge)}px -20% -20%)`;

    /* Pipelines may still be compiling during the first frames, so keep the plain image until then. */
    if (!live) {
      moving = true;
      if (++frames === 3) {
        live = true;
        root.classList.add("is-live");
        document.documentElement.dataset["glass"] = "live";
        measure();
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
  for (const { element } of texts) new ResizeObserver(measure).observe(element);
  addEventListener("scroll", wake, { passive: true });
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
        (event.clientX - box.left) / box.width,
        1 - (event.clientY - box.top) / box.height,
      );
      present = event.clientX >= edge ? 1 : 0;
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
  pick();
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
