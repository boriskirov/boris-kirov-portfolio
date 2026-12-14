import { useEffect, useRef } from "react";

/**
 * A slowly drifting field of ASCII characters shaped by a mask, in the style
 * of https://www.native.agency/work/mogbot. Pure text: it fills a <pre> with
 * characters from " ·-+x" chosen by layered value noise, so there is no canvas
 * and no dependency. Decorative only (aria-hidden, no pointer events).
 *
 * The cursor pushes the pattern away and clears a soft hole under it. The
 * effect eases in and out, so it feels like moving through the field.
 *
 * Props (all optional)
 *   - seed    changes the noise pattern
 *   - cell    character size in px (bigger = chunkier)
 *   - mask    "blob" | "corner" | "band" | "full": the overall shape
 *   - power   contrast of the density curve
 *   - gain    overall density
 */

const CHARS = " ·-+x";
const FRAME_MS = 100; // ~10 fps is plenty for a slow drift
const ACTIVE_FRAME_MS = 33; // ~30 fps while the cursor is interacting
const DRIFT = { time: 0.09, x: 0.04, y: 0.022 };
// Cursor interaction, in px: how far it reaches, how far it shoves the
// pattern, and how wide the cleared hole at its center is.
const REACH = 170;
const PUSH = 90;
const HOLE = 0.5; // fraction of REACH

const MASKS = {
  blob: (x, y) => Math.max(0, 1 - (Math.hypot(x - 0.5, y - 0.5) * 2) ** 2),
  corner: (x, y) => Math.max(0, 1 - (x + y)),
  band: (x, y) => Math.max(0, 1 - Math.abs(y - 0.5) * 3),
  // Even coverage with a gentle fade at the edges, for filling a whole page.
  full: (x, y) => 0.55 + 0.45 * Math.min(1, Math.min(x, 1 - x, y, 1 - y) * 6),
};

// Deterministic hash → [0, 1)
function hash(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 0x85ebca77) >>> 0;
  h = ((h ^ (h >> 13)) >>> 0) * 0x4bf19f61;
  h >>>= 0;
  return ((h ^ (h >> 16)) >>> 0) / 0xffffffff;
}

const smooth = (t) => t * t * (3 - 2 * t);

// Smooth 2D value noise
function noise(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const a = hash(x0, y0, seed);
  const b = hash(x0 + 1, y0, seed);
  const c = hash(x0, y0 + 1, seed);
  const d = hash(x0 + 1, y0 + 1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

const toChar = (v) =>
  CHARS[Math.min(4, Math.max(0, Math.floor(v ** 0.85 * 5 * 1.3)))];

export default function AsciiField({
  seed = 97,
  cell = 10,
  mask = "blob",
  power = 1.5,
  gain = 2.1,
  className = "",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const shape = MASKS[mask] || MASKS.blob;

    let cols = 0;
    let rows = 0;
    let charW = cell * 0.6;
    let weights = new Float32Array(0);
    let time = 0;
    let driftX = 0;
    let driftY = 0;
    let last = 0;
    let lastTick = 0;
    let frame = 0;
    let visible = false;
    let resizeTimer = 0;

    // Cursor in px relative to the field. `strength` eases 0 → 1 → 0 as the
    // cursor enters and leaves; x/y chase the real pointer for a soft follow.
    const cursor = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, inside: false };

    // Width of one character, so the grid matches the rendered font.
    const measure = () => {
      const probe = document.createElement("span");
      probe.style.cssText = `font:${
        getComputedStyle(el).font
      };position:absolute;visibility:hidden;white-space:pre`;
      probe.textContent = "x".repeat(100);
      document.body.appendChild(probe);
      const width = probe.getBoundingClientRect().width / 100;
      probe.remove();
      return width || cell * 0.6;
    };

    const layout = () => {
      const box = el.getBoundingClientRect();
      charW = measure();
      cols = Math.max(1, Math.ceil(box.width / charW));
      rows = Math.max(1, Math.ceil(box.height / cell));
      weights = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          weights[r * cols + c] = shape(c / cols, r / rows);
        }
      }
    };

    const draw = () => {
      const whole = Math.floor(time);
      const blend = smooth(time - whole);
      const seedA = seed + 99 + whole;
      const interacting = cursor.strength > 0.01;
      const lines = [];
      for (let r = 0; r < rows; r++) {
        let line = "";
        for (let c = 0; c < cols; c++) {
          // Where in the field this cell samples from, and how dense it is.
          let sc = c;
          let sr = r;
          let weight = weights[r * cols + c];

          if (interacting) {
            const dx = (c + 0.5) * charW - cursor.x;
            const dy = (r + 0.5) * cell - cursor.y;
            const dist = Math.hypot(dx, dy);
            if (dist < REACH) {
              const near = smooth(1 - dist / REACH) * cursor.strength;
              if (dist > 0.001) {
                // Sample from nearer the cursor, so the pattern looks pushed out.
                sc = c - (dx / dist) * ((near * PUSH) / charW);
                sr = r - (dy / dist) * ((near * PUSH) / cell);
              }
              weight = shape(sc / cols, sr / rows);
              const hole = smooth(Math.max(0, 1 - dist / (REACH * HOLE)));
              weight *= 1 - hole * cursor.strength;
            }
          }

          if (weight <= 0) {
            line += " ";
            continue;
          }
          const slow = 0.65 * noise(sc / 7 + driftX, sr / 4.5 + driftY, seed);
          const nx = sc / 2.6 + driftX * 2.2;
          const ny = sr / 2 + driftY * 2.2;
          const a = noise(nx, ny, seedA);
          const b = noise(nx, ny, seedA + 1);
          const fine = a + (b - a) * blend;
          line += toChar(((slow + 0.35 * fine) * weight) ** power * gain);
        }
        lines.push(line);
      }
      el.textContent = lines.join("\n");
    };

    const tick = (now) => {
      if (!visible) return;
      const dt = Math.min(now - (lastTick || now), 100);
      lastTick = now;

      // Ease the cursor effect in/out and let the hole trail the pointer.
      const goal = cursor.inside ? 1 : 0;
      cursor.strength += (goal - cursor.strength) * Math.min(1, dt / 140);
      if (cursor.strength < 0.005 && !cursor.inside) cursor.strength = 0;
      const follow = Math.min(1, dt / 70);
      cursor.x += (cursor.tx - cursor.x) * follow;
      cursor.y += (cursor.ty - cursor.y) * follow;

      const interval = cursor.strength > 0.01 ? ACTIVE_FRAME_MS : FRAME_MS;
      if (now - last >= interval) {
        const step = Math.min((now - last) / FRAME_MS, 3);
        last = now;
        time += DRIFT.time * step;
        driftX += DRIFT.x * step;
        driftY += DRIFT.y * step;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame && !reduceMotion.matches) {
        lastTick = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    layout();
    draw();

    // Only animate while on screen.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    observer.observe(el);

    // The <pre> ignores pointer events (it must never block the page), so
    // track the pointer on the window and map it into the field.
    const onPointerMove = (event) => {
      if (reduceMotion.matches) return;
      const box = el.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const inside = x >= 0 && y >= 0 && x <= box.width && y <= box.height;
      if (inside && !cursor.inside) {
        // Entering: start under the pointer instead of sliding in from afar.
        cursor.x = x;
        cursor.y = y;
      }
      cursor.inside = inside;
      cursor.tx = x;
      cursor.ty = y;
    };
    const onPointerOut = () => {
      cursor.inside = false;
    };
    const onPointerUp = (event) => {
      if (event.pointerType === "touch") onPointerOut();
    };
    const page = document.documentElement;
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    page.addEventListener("pointerleave", onPointerOut);

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        layout();
        draw();
      }, 200);
    };
    // Watch the element itself: it can resize without the window doing so.
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(el);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      page.removeEventListener("pointerleave", onPointerOut);
      resizeObserver.disconnect();
      clearTimeout(resizeTimer);
    };
  }, [seed, cell, mask, power, gain]);

  return (
    <pre
      ref={ref}
      className={`ascii-field ${className}`.trim()}
      style={{ fontSize: cell, lineHeight: `${cell}px` }}
      aria-hidden="true"
    />
  );
}
