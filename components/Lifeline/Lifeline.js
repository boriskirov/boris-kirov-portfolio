import { useEffect, useRef } from "react";
import { parseTitle } from "../../lib/timeline-links";

// Renders `[text](url)` inside a title as a link. Plain text everywhere else,
// so nothing is ever injected as HTML (see lib/timeline-links.js). A link with
// a thumbnail carries it in `data-thumb`; the hover tooltip reads it from there.
function Title({ text, thumbs }) {
  return (
    <>
      {parseTitle(text).map((node, i) =>
        typeof node === "string" ? (
          node
        ) : (
          <a
            key={i}
            href={node.href}
            target="_blank"
            rel="noreferrer"
            data-thumb={thumbs?.[node.href]}
          >
            {node.label}
          </a>
        ),
      )}
    </>
  );
}

const INTRO_MS = 2200; // length of the opening sweep

/**
 * One dashed rail, one dot per event. Each event reads: number, date, then a
 * title that carries its own links. Vertical on mobile, horizontal on desktop;
 * the layout lives in CSS (see "Lifeline" in components.css) and this component
 * only adds the desktop-only behaviour below.
 */
export default function Lifeline({ entries }) {
  const rail = useRef(null);
  const tipRef = useRef(null);

  // Which layout is active is decided by CSS (the `--layout` custom property),
  // so the breakpoint lives in one place.
  const isHorizontal = (el) =>
    getComputedStyle(el).getPropertyValue("--layout").trim() === "horizontal";

  // Horizontal layout only moves sideways: a mouse wheel (vertical delta)
  // scrubs the rail, and trackpads / touch already scroll it natively.
  useEffect(() => {
    const el = rail.current;
    const onWheel = (e) => {
      if (!isHorizontal(el)) return;
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Intro (horizontal only): on load the rail sweeps from the oldest entry to
  // the newest and eases out at the end, so the page always settles on the
  // latest update. Any wheel / touch / key / click hands control to the user.
  // With reduced motion it jumps straight to the end.
  useEffect(() => {
    const el = rail.current;
    if (!isHorizontal(el)) return;

    const max = () => el.scrollWidth - el.clientWidth;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollLeft = max();
      return;
    }

    el.scrollLeft = 0;
    const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2); // in-out cubic
    const start = performance.now();
    let frame = 0;

    const step = (now) => {
      const t = Math.min((now - start) / INTRO_MS, 1);
      el.scrollLeft = max() * ease(t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    const stop = () => cancelAnimationFrame(frame);
    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach((name) =>
      window.addEventListener(name, stop, { passive: true }),
    );
    return () => {
      stop();
      events.forEach((name) => window.removeEventListener(name, stop));
    };
  }, []);

  // Fades each event as it nears either end of the scrolling axis, the way the
  // original lifeline does: left/right when horizontal (the rail scrolls),
  // top/bottom when vertical (the window scrolls). Events dim gradually over a
  // long runway while the rail stays solid, and events resting at the start
  // stay fully visible until you scroll them.
  useEffect(() => {
    const el = rail.current;
    const events = el.querySelectorAll(".lifeline-event");
    const touch = window.matchMedia("(pointer: coarse)").matches;

    const update = () => {
      const horizontal = isHorizontal(el);
      const box = el.getBoundingClientRect();
      // Along the scrolling axis: the rail's width, or the window's height.
      const size = horizontal ? box.width : window.innerHeight;
      const scrolled = horizontal ? el.scrollLeft : window.scrollY;
      const zoneStart = horizontal ? (touch ? 160 : 400) : size * 0.25;
      const zoneEnd = horizontal ? (touch ? 72 : 200) : size * 0.2;

      events.forEach((event) => {
        const rect = event.getBoundingClientRect();
        const start = horizontal ? rect.left - box.left : rect.top;
        const length = horizontal ? rect.width : rect.height;
        const center = start + length / 2;
        let opacity = 1;

        // Start edge: fade only as scrolling carries the event past where it
        // rests.
        const rest = Math.min(start + scrolled, zoneStart);
        if (start < rest) opacity = Math.max(start, 0) / rest;

        // End edge: fade out as the event's center nears it.
        if (center > size - zoneEnd) {
          opacity = Math.min(opacity, (size - center) / zoneEnd);
        }

        // Touch screens scrolling sideways: keep mostly-visible events readable.
        if (touch && horizontal) {
          const visible =
            Math.min(rect.right - box.left, size - 12) - Math.max(start, 0);
          if (visible / rect.width >= 0.5) opacity = 1;
        }

        event.style.opacity = Math.min(1, Math.max(0, opacity));
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Hover thumbnails: one shared tooltip, fixed to the viewport so the rail's
  // scroll box never clips it, that follows the pointer over any link that has
  // a `data-thumb`. Keyboard focus shows it beside the link. Not on touch.
  useEffect(() => {
    const el = rail.current;
    const tip = tipRef.current;
    if (window.matchMedia("(pointer: coarse)").matches) return undefined;
    const img = tip.querySelector("img");
    let current = null;

    const place = (x, y) => {
      const gap = 16;
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      const left = x + gap + w > window.innerWidth ? x - gap - w : x + gap;
      const top = y + gap + h > window.innerHeight ? y - gap - h : y + gap;
      tip.style.transform = `translate(${Math.max(8, left)}px, ${Math.max(
        8,
        top,
      )}px)`;
    };
    const hide = () => {
      current = null;
      tip.classList.remove("is-shown");
    };
    const show = (link, x, y) => {
      if (link !== current) {
        current = link;
        tip.classList.remove("is-ready");
        img.src = link.dataset.thumb;
        if (img.complete && img.naturalWidth) tip.classList.add("is-ready");
      }
      place(x, y);
      tip.classList.add("is-shown");
    };
    const linkAt = (event) => event.target.closest?.("a[data-thumb]");

    const onMove = (event) => {
      const link = linkAt(event);
      if (link) show(link, event.clientX, event.clientY);
      else hide();
    };
    const onFocus = (event) => {
      const link = linkAt(event);
      if (!link) return;
      const box = link.getBoundingClientRect();
      show(link, box.left, box.bottom - 16 + 4);
    };
    const onLoad = () => tip.classList.add("is-ready");
    const onError = () => hide();

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", hide);
    el.addEventListener("focusin", onFocus);
    el.addEventListener("focusout", hide);
    el.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onError);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", hide);
      el.removeEventListener("focusin", onFocus);
      el.removeEventListener("focusout", hide);
      el.removeEventListener("scroll", hide);
      window.removeEventListener("scroll", hide);
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
  }, []);

  return (
    <>
      <div className="lifeline" ref={rail}>
        <ol className="lifeline-track" aria-label="Contributions timeline">
          {entries.map(({ number, date, label, title, thumbs }) => (
            <li className="lifeline-event" key={date + number}>
              <div className="lifeline-marker">
                <span className="lifeline-number">{number}</span>
                <time className="lifeline-date" dateTime={date}>
                  {label}
                </time>
              </div>
              <p className="lifeline-title">
                <Title text={title} thumbs={thumbs} />
              </p>
            </li>
          ))}
        </ol>
      </div>
      <div className="lifeline-thumb" ref={tipRef} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" />
      </div>
    </>
  );
}
