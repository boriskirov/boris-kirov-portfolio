import Image from "next/image";

// Building blocks for the KosmosUI page: a titled section, and a specimen
// (live preview + the markup that produces it).

export function Section({ id, title, children }) {
  return (
    <section className="kos-section" id={id}>
      <p className="kos-kicker">{title}</p>
      {children}
    </section>
  );
}

/**
 * One documented piece: its name and CSS classes, a live preview, and a
 * collapsible code sample. `code` is the markup as you would write it.
 */
export function Specimen({ name, classes, note, code, children }) {
  return (
    <div className="kos-specimen">
      <div className="kos-specimen-head">
        <h6>{name}</h6>
        {classes && <code className="kos-classes">{classes}</code>}
      </div>
      {note && <p className="kos-note">{note}</p>}
      <div className="kos-preview">{children}</div>
      {code && (
        <details className="kos-code">
          <summary>Code</summary>
          <pre>
            <code>{code}</code>
          </pre>
        </details>
      )}
    </div>
  );
}

/** A specimen that shows every icon in `icons` with its name. */
export function IconGrid({ icons, light, ...specimen }) {
  return (
    <Specimen {...specimen} name={`${specimen.name} (${icons.length})`}>
      <ul className="kos-icons">
        {icons.map(({ name, src, plain }) => (
          <li className="kos-icon" key={src}>
            <span
              className={light ? "kos-icon-art kos-icon-light" : "kos-icon-art"}
            >
              <Image
                src={src}
                alt=""
                width={24}
                height={24}
                className={plain ? "kos-icon-img icon" : "kos-icon-img"}
              />
            </span>
            <code>{name}</code>
          </li>
        ))}
      </ul>
    </Specimen>
  );
}
