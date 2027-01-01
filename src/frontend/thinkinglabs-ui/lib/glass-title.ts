/** The part of the page title that lies under the glass: its letters bend with the flutes. */
/** It is a small canvas beside the heading, so it scrolls with the page in step with the letters on the paper. */
const PAD = 4;
/** Letters are kept at twice the size they are drawn at, so that bending them leaves no steps. */
const DETAIL = 2;
const MAX_RATIO = 3;

/** What the letters need to know about the glass in front of them. */
export interface TitleLight {
  /** Width of one flute in CSS pixels. */
  readonly flute: number;
  /** Pointer from the left of the pane, 0 to 1, and how present it is. Flutes near it are clear. */
  readonly pointer: number;
  readonly presence: number;
  /** Colour of the letters: 0 white, 1 ink. */
  readonly ink: number;
}

/** Draws the covered part of one heading. The heading itself stays real text and is clipped at the edge. */
export class GlassTitle {
  readonly #element: HTMLElement;
  readonly #pane: HTMLElement;
  readonly #canvas = document.createElement("canvas");
  readonly #letters = document.createElement("canvas");
  #start = 0;
  #aspect = 1;
  #paneWidth = 1;
  #ratio = 1;
  #lettering = 1;
  #colors = ["white", "black"] as const as readonly [string, string];
  #clip = "";
  #drawn = "";
  #live = false;

  constructor(element: HTMLElement, pane: HTMLElement) {
    this.#element = element;
    this.#pane = pane;
    this.#canvas.className = "tl-title-glass";
    this.#canvas.setAttribute("aria-hidden", "true");
  }

  /** Copy the letters at their measured places. Call again whenever the page changes its size. */
  measure(): void {
    const own = this.#element.getBoundingClientRect();
    const pane = this.#pane.getBoundingClientRect();
    const home = this.#element.parentElement?.getBoundingClientRect();
    const context = this.#letters.getContext("2d");
    const left = Math.max(own.left - PAD, pane.left);
    const right = Math.min(own.right + PAD, pane.right);
    this.#drawn = "";
    if (!home || !context || right <= left) return;
    /* The edge runs beside the glass, or below it where the photo is as wide as the screen. */
    const below = own.right <= pane.right;
    const top = own.top - PAD;
    const width = right - left;
    const height = below ? pane.bottom - top : own.height + 2 * PAD;
    if (height <= 0) return;
    const ratio = Math.min(devicePixelRatio || 1, MAX_RATIO);
    this.#ratio = ratio;
    this.#start = left - pane.left;
    this.#paneWidth = pane.width;
    this.#aspect = pane.width / pane.height;
    this.#canvas.width = Math.round(width * ratio);
    this.#canvas.height = Math.round(height * ratio);
    Object.assign(this.#canvas.style, {
      left: `${left - home.left}px`,
      top: `${top - home.top}px`,
      width: `${width}px`,
      height: `${height}px`,
    });

    const scale = ratio * DETAIL;
    this.#letters.width = Math.round(width * scale);
    this.#letters.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const style = getComputedStyle(this.#element);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    this.#lettering = Math.min(1, Number.parseFloat(style.fontSize) / 48);
    this.#colors = [
      style.getPropertyValue("--tl-media-ink").trim() || "white",
      style.getPropertyValue("--tl-media-ink-dark").trim() || "black",
    ];
    const ascent = context.measureText("x").fontBoundingBoxAscent;
    const range = document.createRange();
    const walker = document.createTreeWalker(this.#element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const letters = text.textContent ?? "";
      for (let i = 0; i < letters.length; i++) {
        const letter = letters.charAt(i);
        if (!letter.trim()) continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const box = range.getClientRects()[0];
        if (box) context.fillText(letter, box.left - left, box.top - top + ascent);
      }
    }
    this.#clip = below
      ? `inset(${pane.bottom - own.top}px -20px -20%)`
      : `inset(-20% -20px -20% ${pane.right - own.left}px)`;
    if (this.#live) this.#element.style.clipPath = this.#clip;
  }

  /** Take over the covered letters from the heading. */
  show(): void {
    this.#live = true;
    this.#element.after(this.#canvas);
    this.#element.style.clipPath = this.#clip;
  }

  /** Give the letters back to the heading. */
  remove(): void {
    this.#live = false;
    this.#canvas.remove();
    this.#element.style.clipPath = "";
  }

  /** Draw the letters column by column, each from the place that its flute shows. */
  draw({ flute, pointer, presence, ink }: TitleLight): void {
    const state = [flute, pointer, presence, ink].map((value) => value.toFixed(3)).join();
    const context = this.#canvas.getContext("2d");
    if (!this.#live || !context || state === this.#drawn || !this.#letters.width) return;
    this.#drawn = state;
    const { width, height } = this.#canvas;
    context.clearRect(0, 0, width, height);
    let centre = -1;
    let power = 1;
    for (let column = 0; column < width; column++) {
      const x = this.#start + (column + 0.5) / this.#ratio;
      const middle = (Math.floor(x / flute) + 0.5) * flute;
      if (middle !== centre) {
        centre = middle;
        const distance = (centre / this.#paneWidth - pointer) * this.#aspect;
        power = 1 - Math.exp(-34 * distance * distance) * presence;
      }
      const t = ((x - centre) / flute) * 2;
      const bent = centre + (t + 0.9 * t * t * t) * power * flute * 0.3;
      const from = x + (bent - x) * power * this.#lettering;
      const source = (from - this.#start) * this.#ratio * DETAIL - DETAIL / 2;
      context.drawImage(
        this.#letters,
        source,
        0,
        DETAIL,
        this.#letters.height,
        column,
        0,
        1,
        height,
      );
    }
    context.globalCompositeOperation = "source-in";
    context.fillStyle = this.#colors[0];
    context.fillRect(0, 0, width, height);
    if (ink > 0) {
      context.globalCompositeOperation = "source-atop";
      context.globalAlpha = ink;
      context.fillStyle = this.#colors[1];
      context.fillRect(0, 0, width, height);
      context.globalAlpha = 1;
    }
    context.globalCompositeOperation = "source-over";
  }
}
