import { forwardRef, useRef, useImperativeHandle, useEffect, useCallback } from 'react';

export interface DrawCanvasHandle {
  snapshot(): string;
  /** Like snapshot() but renders only the player's strokes on a plain white
   *  background — no ghost/guide text. Use this for OCR so the watermark
   *  can't help the recogniser. */
  snapshotStrokes(): string;
  clear(): void;
  undo(): boolean;
  fadeOut(duration?: number): void;
  getStrokes(): number;
  getContext(): CanvasRenderingContext2D | null;
  getPoints(): [number, number][];
}

interface DrawCanvasProps {
  color?: string;
  penWidth?: number;
  bg?: string;
  ghostText?: string;
  ghostColor?: string;
  ghostOpacity?: number;
  guided?: boolean;
  disabled?: boolean;
}

/*
 * Landscape, because words are written left-to-right. The bitmap was 400x500
 * — taller than wide — which gave a wide word like "buenas noches" almost no
 * horizontal room and wasted the vertical space.
 *
 * The CSS ratio is NOT hard-coded to match: the canvas is a replaced element,
 * so with width/height auto and max-width/max-height caps the browser scales
 * it to fit while preserving this intrinsic ratio. That keeps `pos()` honest
 * for free — it maps pointer x/y by W/rect.width and H/rect.height, so any
 * disagreement between the bitmap and the rendered box would skew strokes and
 * the image handed to the recogniser.
 */
const W = 520;
const H = 390;

/**
 * Resolve `var(--token)` references to real values.
 *
 * The canvas 2D context is not CSS: `strokeStyle`, `fillStyle` and `font` all
 * reject `var()`, and assigning an unparseable value is a **silent no-op** that
 * leaves the previous value in place. Passing `hsl(var(--primary))` as an ink
 * colour therefore drew in the default black, which is why every answer was
 * marked wrong — black ink on a dark board thresholded to the same white as
 * the background, so the recogniser received a blank image.
 */
function resolveCssValue(value: string): string {
  if (!value.includes('var(')) return value;
  const root = getComputedStyle(document.documentElement);
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]*))?\)/g, (_m, name, fallback) => {
    const resolved = root.getPropertyValue(name).trim();
    return resolved || (fallback ?? '').trim();
  });
}

export const DrawCanvas = forwardRef<DrawCanvasHandle, DrawCanvasProps>(
  function DrawCanvas(
    { color = 'hsl(var(--primary))', penWidth = 12, bg = 'transparent', ghostText, ghostColor = 'hsl(var(--foreground))', ghostOpacity = 0.08, guided = false, disabled = false },
    ref,
  ) {
    const cRef = useRef<HTMLCanvasElement>(null);
    const drawing = useRef(false);
    const last = useRef<[number, number] | null>(null);
    const strokeCount = useRef(0);
    const allPoints = useRef<[number, number][]>([]);
    const history = useRef<{ image: ImageData; pointCount: number }[]>([]);
    const fadeAnimRef = useRef<number | null>(null);

    const getCtx = useCallback(() => {
      return cRef.current?.getContext('2d') ?? null;
    }, []);

    /*
     * Draws the faint trace-guide watermark.
     *
     * The font family has to be resolved in JS first. The canvas 2D `font`
     * property is not CSS — it does not accept `var()`, and assigning an
     * unparseable value is a silent no-op that leaves the previous font in
     * place. This used to be set to
     * `'bold 48px var(--word-font, sans-serif), sans-serif'`, which every
     * browser rejected, so the guide was drawn at the 10px sans-serif default
     * instead of 48px: technically present, far too small to see, and only ~76
     * pixels of ink on a 400x500 bitmap.
     */
    const drawGhost = useCallback(
      (ctx: CanvasRenderingContext2D) => {
        if (!ghostText || guided) return;
        const family =
          getComputedStyle(document.documentElement)
            .getPropertyValue('--word-font')
            .trim() || 'sans-serif';
        ctx.save();
        ctx.fillStyle = resolveCssValue(ghostColor);
        ctx.globalAlpha = ghostOpacity;
        ctx.font = `bold 48px ${family}, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ghostText, W / 2, H / 2);
        ctx.restore();
      },
      [ghostText, ghostColor, ghostOpacity, guided],
    );

    useEffect(() => {
      if (guided) return;
      const canvas = cRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      drawGhost(ctx);
      strokeCount.current = 0;
      allPoints.current = [];
      history.current = [];
    }, [drawGhost, guided]);

    useImperativeHandle(ref, () => ({
      snapshot() {
        const tmp = document.createElement('canvas');
        tmp.width = W;
        tmp.height = H;
        const x = tmp.getContext('2d');
        if (x) {
          x.fillStyle = resolveCssValue(bg);
          x.fillRect(0, 0, W, H);
          if (cRef.current) x.drawImage(cRef.current, 0, 0);
        }
        return tmp.toDataURL('image/webp', 0.72);
      },
      snapshotStrokes() {
        // Produce a clean black-on-white image with only the player's strokes,
        // excluding the faint guide watermark so the recogniser cannot read it
        // instead of the drawing.
        const tmp = document.createElement('canvas');
        tmp.width = W;
        tmp.height = H;
        const x = tmp.getContext('2d');
        if (!x) {
          // Fallback: return the regular snapshot if 2d context is unavailable.
          const fb = document.createElement('canvas');
          fb.width = W; fb.height = H;
          const fx = fb.getContext('2d');
          if (fx) { fx.fillStyle = resolveCssValue(bg); fx.fillRect(0, 0, W, H); if (cRef.current) fx.drawImage(cRef.current, 0, 0); }
          return fb.toDataURL('image/webp', 0.72);
        }
        /*
         * Keyed on ALPHA, not brightness.
         *
         * This previously composited the board onto white and thresholded
         * luma > 80 as "ink", which silently assumed the player draws in a
         * bright colour on a dark background. With the default ink resolving
         * to black (see resolveCssValue), ink and background both fell on the
         * dark side of that threshold, both mapped to white, and the recogniser
         * was handed a blank page — so a perfectly good "uno" scored wrong
         * every time and cost a heart.
         *
         * The visible canvas is cleared to full transparency and only strokes
         * and the guide are painted onto it, so alpha alone identifies ink
         * exactly, whatever colour is selected. The cutoff sits above the
         * guide's ~0.14 alpha (~36) and far below a stroke's 255, which is
         * what keeps the watermark out of the recogniser's input.
         */
        const src = cRef.current;
        if (!src) return tmp.toDataURL('image/png');
        const srcCtx = src.getContext('2d');
        if (!srcCtx) return tmp.toDataURL('image/png');

        const srcData = srcCtx.getImageData(0, 0, W, H).data;
        const out = x.createImageData(W, H);
        const o = out.data;
        const INK_ALPHA_CUTOFF = 90;
        for (let i = 0; i < srcData.length; i += 4) {
          const v = srcData[i + 3] > INK_ALPHA_CUTOFF ? 0 : 255;
          o[i] = v; o[i + 1] = v; o[i + 2] = v; o[i + 3] = 255;
        }
        x.putImageData(out, 0, 0);
        return tmp.toDataURL('image/png');
      },
      clear() {
        const ctx = getCtx();
        if (!ctx) return;
        if (fadeAnimRef.current) { cancelAnimationFrame(fadeAnimRef.current); fadeAnimRef.current = null; }
        ctx.clearRect(0, 0, W, H);
        drawGhost(ctx);
        strokeCount.current = 0;
        allPoints.current = [];
        history.current = [];
      },
      undo() {
        const ctx = getCtx();
        const previous = history.current.pop();
        if (!ctx || !previous) return false;
        ctx.putImageData(previous.image, 0, 0);
        allPoints.current.length = previous.pointCount;
        strokeCount.current = Math.max(0, strokeCount.current - 1);
        return true;
      },
      fadeOut(duration = 900) {
        const canvas = cRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (fadeAnimRef.current) cancelAnimationFrame(fadeAnimRef.current);

        const snapshotData = ctx.getImageData(0, 0, W, H);
        const start = performance.now();

        const fade = (now: number) => {
          const elapsed = now - start;
          const t = Math.min(1, elapsed / duration);
          const alpha = 1 - t;

          ctx.clearRect(0, 0, W, H);
          drawGhost(ctx);
          ctx.globalAlpha = alpha;
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = W;
          tempCanvas.height = H;
          const tempCtx = tempCanvas.getContext('2d');
          if (tempCtx) {
            tempCtx.putImageData(snapshotData, 0, 0);
            ctx.drawImage(tempCanvas, 0, 0);
          }
          ctx.globalAlpha = 1;

          if (t < 1) {
            fadeAnimRef.current = requestAnimationFrame(fade);
          } else {
            ctx.clearRect(0, 0, W, H);
            drawGhost(ctx);
            strokeCount.current = 0;
            allPoints.current = [];
            history.current = [];
            fadeAnimRef.current = null;
          }
        };

        fadeAnimRef.current = requestAnimationFrame(fade);
      },
      getStrokes() {
        return strokeCount.current;
      },
      getContext() {
        return getCtx();
      },
      getPoints() {
        return allPoints.current;
      },
    }), [getCtx, bg, drawGhost]);

    const pos = useCallback(
      (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
        const canvas = cRef.current;
        if (!canvas) return [0, 0];
        const r = canvas.getBoundingClientRect();
        return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];
      },
      [],
    );

    const handlePointerDown = useCallback(
      (e: React.PointerEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        const canvas = cRef.current;
        if (!canvas) return;
        if (drawing.current || disabled) return;
        const ctx = getCtx();
        if (!ctx) return;
        if (guided) {
          history.current.push({ image: ctx.getImageData(0, 0, W, H), pointCount: allPoints.current.length });
          if (history.current.length > 24) history.current.shift();
        }
        canvas.setPointerCapture(e.pointerId);
        drawing.current = true;
        last.current = pos(e);
        allPoints.current.push(last.current);
        strokeCount.current++;
        // A dot is a real stroke (punctuation, accents, Arabic marks).
        ctx.fillStyle = resolveCssValue(color);
        ctx.beginPath();
        ctx.arc(last.current[0], last.current[1], penWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      },
      [pos, getCtx, guided, color, penWidth, disabled],
    );

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!drawing.current || disabled) return;
        const ctx = getCtx();
        if (!ctx) return;
        const p = pos(e);
        ctx.strokeStyle = resolveCssValue(color);
        ctx.lineWidth = penWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(last.current?.[0] ?? p[0], last.current?.[1] ?? p[1]);
        ctx.lineTo(p[0], p[1]);
        ctx.stroke();
        last.current = p;
        allPoints.current.push(p);
      },
      [getCtx, color, penWidth, pos, disabled],
    );

    const handlePointerUp = useCallback(() => {
      drawing.current = false;
      last.current = null;
    }, []);

    return (
      <div className="relative h-full w-full">
      <canvas
        ref={cRef}
        width={W}
        height={H}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="rounded-xl"
        style={{
          /*
           * `block`, not the UA default `inline`. An inline replaced element
           * sits on its containing line's text baseline, which reserves
           * descender space below it — space that is part of the element's
           * layout box but never painted. The bordered wrapper is `w-fit`, so
           * it sized itself to that full layout box, ending up visibly taller
           * than the canvas's actual pixels and leaving a dead strip inside
           * the border. `block` removes the baseline participation entirely,
           * so the wrapper now matches the canvas exactly.
           */
          display: 'block',
          /*
           * Plain 100%/100%, not `auto` + `max-*`. The direct parent (the
           * bordered box in draw.tsx) now sizes itself with
           * `aspect-[520/390]` — the same ratio as this bitmap — so its
           * resolved size is definite and these percentages simply fill it
           * exactly. That parent box IS the canvas's containing block, so
           * there is no separate box that could disagree with it: the border
           * always matches the drawing surface exactly, on every screen.
           */
          width: '100%',
          height: '100%',
          background: resolveCssValue(bg),
          backgroundImage: guided
            ? 'linear-gradient(to right, hsl(var(--foreground) / .08) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--foreground) / .08) 1px, transparent 1px)'
            : undefined,
          backgroundSize: guided ? '25% 25%' : undefined,
          touchAction: 'none',
          cursor: 'crosshair',
        }}
      />
      {guided && ghostText && <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center font-bold text-foreground/15 break-all" style={{fontFamily:'var(--word-font, sans-serif)',fontSize:'clamp(1.35rem, 5vw, 2.6rem)'}}>{ghostText}</div>}
      </div>
    );
  },
);
