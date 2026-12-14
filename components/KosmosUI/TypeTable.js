import { useEffect, useRef, useState } from "react";

// One row per size token. Elements and classes that share a size are listed
// together; the sample is the plain element, which proves they match. The px
// value is read from the rendered sample, so it can't disagree with the CSS.
const SIZES = [
  { token: "2xl", Tag: "h1", use: ["h1", ".heading-2xl", ".text-2xl"] },
  { token: "xl", Tag: "h3", use: ["h3", ".text-xl"] },
  { token: "lg", Tag: "h4", use: ["h4", ".heading-md", "p", ".text-lg"] },
  { token: "md", Tag: "h5", use: ["h5", "h6", ".text-md"] },
  { token: "sm", Tag: "small", use: ["small", ".text-sm"] },
];

function Row({ token, Tag, use }) {
  const sample = useRef(null);
  const [px, setPx] = useState("");

  useEffect(() => {
    setPx(getComputedStyle(sample.current).fontSize);
  }, []);

  return (
    <div className="kos-type-row">
      <code>
        --font-size-{token} · {px}
      </code>
      <code className="text-subtle">{use.join("  ")}</code>
      <Tag ref={sample}>Design is how it works</Tag>
    </div>
  );
}

export default function TypeTable() {
  return (
    <div className="kos-type">
      {SIZES.map((size) => (
        <Row key={size.token} {...size} />
      ))}
    </div>
  );
}
