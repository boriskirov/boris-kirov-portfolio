import { useEffect, useRef } from "react";

// Renders `[text](url)` inside a title as a link. Plain text everywhere else,
// so nothing is ever injected as HTML. Only http(s) and site-relative URLs link.
function Title({ text }) {
  // split() with capture groups → [text, linkText, href, text, linkText, href, …]
  const parts = text.split(/\[([^\]]+)\]\(([^)\s]+)\)/);
  const nodes = [];
  for (let i = 0; i < parts.length; i += 3) {
    nodes.push(parts[i]);
    const [label, href] = [parts[i + 1], parts[i + 2]];
    if (label && /^(https?:\/\/|\/)/.test(href)) {
      nodes.push(
        <a key={i} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>,
      );
    } else if (label) {
      nodes.push(label);
    }
  }
  return <>{nodes}</>;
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

  return (
    <div className="lifeline" ref={rail}>
      <ol className="lifeline-track" aria-label="Contributions timeline">
        {entries.map(({ number, date, label, title }) => (
          <li className="lifeline-event" key={date + number}>
            <div className="lifeline-marker">
              <span className="lifeline-number">{number}</span>
              <time className="lifeline-date" dateTime={date}>
                {label}
              </time>
            </div>
            <p className="lifeline-title">
              <Title text={title} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
