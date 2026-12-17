import Image from "next/image";
import Link from "next/link";

import Page from "../../components/Page";
import Card from "../../components/Card";
import Timeline from "../../components/Timeline/Timeline";
import Highlights from "../../components/Highlights/Highlights";
import GithubMap from "../../components/GithubMap";
import {
  Section,
  Specimen,
  IconGrid,
} from "../../components/KosmosUI/Specimen";
import TypeTable from "../../components/KosmosUI/TypeTable";
import { COLORS, SPACING } from "../../components/KosmosUI/tokens";
import { getIcons } from "../../lib/icons";

// Made-up GitHub activity so the heatmap can be seen without a token or the
// network. Deterministic (fixed start date, no randomness) so server and
// client render the same markup.
const SAMPLE_COLORS = ["#0e4429", "#006d32", "#26a641", "#39d353"];
const DAY_MS = 86400000;
const SAMPLE_START = Date.UTC(2025, 11, 14); // a Sunday: weeks start on Sunday

// Like GitHub's real calendar, the first and last weeks are partial: the year
// starts on a Wednesday and ends on a Monday, so those weeks have fewer days.
const SAMPLE_FIRST_DAY = 3;
const SAMPLE_LAST_DAY = 53 * 7 - 5;
const sampleWeeks = [];
for (let i = SAMPLE_FIRST_DAY; i < SAMPLE_LAST_DAY; i++) {
  const n = (i * 37) % 11;
  const count = n > 5 ? n - 5 : 0;
  const week = Math.floor(i / 7);
  sampleWeeks[week] ??= { contributionDays: [] };
  sampleWeeks[week].contributionDays.push({
    date: new Date(SAMPLE_START + i * DAY_MS).toISOString().slice(0, 10),
    contributionCount: count,
    color: SAMPLE_COLORS[Math.min(3, Math.max(0, count - 1))],
  });
}

const sampleActivity = {
  username: "boriskirov",
  totalContributions: 1234,
  calendar: { weeks: sampleWeeks },
  items: [
    {
      id: "sample-1",
      type: "pr",
      typeLabel: "PR",
      label: "Opened PR #10423",
      repo: "elastic/eui",
      url: "https://github.com/elastic/eui/pull/10423",
      occurredAt: "2026-12-09T10:00:00Z",
    },
    {
      id: "sample-2",
      type: "review",
      typeLabel: "Review",
      label: "Reviewed PR #299083",
      repo: "elastic/kibana",
      url: "https://github.com/elastic/kibana/pull/299083",
      occurredAt: "2026-10-20T10:00:00Z",
    },
  ],
};

export async function getStaticProps() {
  return { props: { icons: getIcons() } };
}

const KosmosUI = ({ icons }) => (
  <Page
    title="KosmosUI"
    description="KosmosUI, the small design system behind boriskirov.me: tokens, type and components."
  >
    <h1 className="heading-2xl">KosmosUI</h1>
    <p className="kos-intro">
      The small design system behind this portfolio. Plain CSS in four layers
      (tokens, base, utilities, components), no framework. Everything below is
      rendered with the real classes and components, so this page is also the
      place to see what exists before adding something new.
    </p>

    {/* ------------------------------------------------------------ */}
    <Section id="colors" title="Foundations / Color">
      <Specimen
        name="Color"
        classes="--color-* · --text-color-* · palette"
        note="Hover a swatch for its CSS variable. Colors read the live tokens, so this always matches tokens.css."
        code={`color: var(--color-text);
background: var(--color-bg);
border: 1px solid var(--overlay-border-color);`}
      >
        <div className="kos-colors">
          {COLORS.map(({ group, tokens }) => (
            <div key={group} className="kos-color-row">
              <span className="kos-color-label">{group}</span>
              <div className="kos-swatches">
                {tokens.map((token) => (
                  <div className="kos-swatch" key={token} title={`--${token}`}>
                    <span
                      className="kos-swatch-chip"
                      style={{ background: `var(--${token})` }}
                    />
                    <code>{token}</code>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Specimen>
    </Section>

    <Section id="typography" title="Foundations / Typography">
      <Specimen
        name="Typography"
        classes="--font-size-*"
        note="Inter for text, Inconsolata for code (⌥+S swaps the site to monospace). One row per size: every element and class listed beside a token uses that size."
        code={`<h1 className="heading-2xl">Page title</h1>
<h6 className="heading-md">Card title</h6>
<p>Body copy.</p>
<small>Secondary text</small>
<p className="text-xl">Lead</p>`}
      >
        <TypeTable />
      </Specimen>

      <Specimen
        name="Quote, code, rule"
        classes="blockquote pre hr"
        code={`<blockquote>Quote</blockquote>
<pre><code>const x = 1;</code></pre>
<hr />`}
      >
        <div className="kos-stack">
          <blockquote>Make it work, make it right, make it fast.</blockquote>
          <pre>
            <code>{"const kosmos = 'small and sharp';"}</code>
          </pre>
          <hr />
        </div>
      </Specimen>
    </Section>

    <Section id="space" title="Foundations / Space, shape, size">
      <Specimen
        name="Spacing"
        classes="--space-*"
        code={`padding: var(--space-large);\ngap: var(--space-small);`}
      >
        <div className="kos-rows">
          {SPACING.map(([name, px]) => (
            <div className="kos-row" key={name}>
              <code>{name}</code>
              <span
                className="kos-space-bar"
                style={{ width: `var(--space-${name})` }}
              />
              <small className="text-subtle">{px}</small>
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen
        name="Shape"
        classes="--border-radius-*"
        note="Panels and buttons are square. Only circles (dots, logos, avatars) are round."
        code={`border-radius: var(--border-radius-small);  /* 0 */\nborder-radius: var(--border-radius-circle);`}
      >
        <div className="kos-shapes">
          <div>
            <span className="kos-shape" />
            <small>small / medium</small>
          </div>
          <div>
            <span className="kos-shape kos-shape-circle" />
            <small>circle</small>
          </div>
        </div>
      </Specimen>
    </Section>

    <Section id="icons" title="Foundations / Icons">
      <IconGrid
        name="Interface icons"
        classes=".icon"
        note="Black SVGs in /public, inverted to white by .icon (18px in the app, 24px here)."
        icons={icons.filter((icon) => icon.plain)}
        code={`<Image src="/home.svg" alt="" width={18} height={18} className="icon" />`}
      />
      <IconGrid
        name="Brand & color artwork"
        note="Keep their own colors, so they are used without .icon."
        icons={icons.filter((icon) => !icon.plain)}
        light
        code={`<Image src="/figma.svg" alt="" width={24} height={24} />`}
      />
    </Section>

    {/* ------------------------------------------------------------ */}
    <Section id="card" title="Components / Card">
      <Specimen
        name="Card"
        classes=".card .card-link .card-column .card-row"
        note="The glass surface. Every variant has the same 16px padding on all sides; pass href or onClick and it becomes interactive."
        code={`<Card variant="column">
  <h6 className="heading-md">Title</h6>
  <small>Description</small>
  <small className="tag">Category</small>
</Card>

<Card as={Link} href="/about" variant="row">…</Card>`}
      >
        <div className="kos-stack">
          <Card variant="column">
            <h6 className="heading-md">Column card</h6>
            <small>A title, a description and a tag.</small>
            <small className="tag">Category</small>
          </Card>
          <Card as={Link} href="/about" variant="column">
            <h6 className="heading-md">Interactive card</h6>
            <small>Rendered as a link, so it highlights on hover.</small>
          </Card>
          <Card variant="row">
            <div>
              <Image width={32} height={32} alt="" src="/figma.png" />
              <h6 className="heading-md">Row card</h6>
            </div>
            <small className="tag">Design</small>
          </Card>
          <Card as={Link} href="/about" variant="row">
            <div>
              <Image width={32} height={32} alt="" src="/figma.png" />
              <h6 className="heading-md">Interactive row card</h6>
            </div>
            <small className="tag">Design</small>
          </Card>
        </div>
      </Specimen>

      <Specimen
        name="Metric"
        classes=".metric .metric-header .metric.borderless"
        code={`<div className="metric">
  <div className="metric-header flex">
    <h6>Title</h6>
  </div>
  <hr />
  …
</div>`}
      >
        <div className="kos-stack">
          <div className="metric">
            <div className="metric-header-split">
              <h6>Metric panel</h6>
              <span className="tag-metric-badge">12</span>
            </div>
            <hr />
            <p>Content sits below a rule.</p>
          </div>
          <div className="metric borderless">
            <p>.metric.borderless drops the surface.</p>
          </div>
        </div>
      </Specimen>

      <Specimen
        name="Modal"
        classes=".modal-content .modal-body .modal-footer"
        note="Shown inline here; in the app it sits on .modal-overlay via the Modal component."
        code={`<Modal show={open} onClose={close} title="Title" body="Text" />`}
      >
        <div className="modal-content kos-modal">
          <div className="modal-body">
            <h1 className="heading-2xl">Modal title</h1>
            <p>Body text goes here.</p>
          </div>
          <div className="modal-footer">
            <small>powered by Elastic</small>
          </div>
        </div>
      </Specimen>
    </Section>

    <Section id="controls" title="Components / Controls">
      <Specimen
        name="Icon button"
        classes=".footer-button .icon"
        note="Square, 40px, icon inverted via .icon. Hover shows the card-hover surface."
        code={`<button className="footer-button" aria-label="Close">
  <Image src="/close.svg" alt="" width={18} height={18} className="icon" />
</button>`}
      >
        <div className="flex">
          {["/home.svg", "/close.svg", "/chat.svg"].map((src) => (
            <button className="footer-button" key={src} aria-label={src}>
              <Image src={src} alt="" width={18} height={18} className="icon" />
            </button>
          ))}
        </div>
      </Specimen>

      <Specimen
        name="Tag"
        classes=".tag .tag-shortcut .tag-metric-badge"
        note="One chip in three names: same height, spacing, color and type. Pick the name that says what it holds."
        code={`<small className="tag">Category</small>
<kbd className="tag-shortcut">⌘ K</kbd>
<span className="tag-metric-badge">3</span>`}
      >
        <div className="flex items-center">
          <small className="tag">Category</small>
          <kbd className="tag-shortcut">⌘ K</kbd>
          <span className="tag-metric-badge">3</span>
        </div>
      </Specimen>

      <Specimen
        name="Accordion"
        classes="details.dic-card · .highlights-accordion"
        note="Native details/summary. The chevron comes from the site-wide rule in base.css."
        code={`<details className="dic-card">
  <summary>Term</summary>
  <span>Definition</span>
</details>`}
      >
        <div className="kos-stack">
          <details className="dic-card" open>
            <summary>Glossary term</summary>
            <span>A short definition revealed on open.</span>
          </details>
          <Highlights />
        </div>
      </Specimen>
    </Section>

    <Section id="patterns" title="Components / Patterns">
      <Specimen
        name="Career timeline"
        classes=".career .career-row"
        note="Number, rail, dot, then company • dates, role with logo, focus. Used on About."
        code={`<div className="career">
  <Timeline />   {/* reads public/boris.json */}
</div>`}
      >
        <div className="career">
          <Timeline />
        </div>
      </Specimen>

      <Specimen
        name="GitHub activity"
        classes=".github-graph .github-graph-day"
        note="Sample data, so it renders without a GitHub token. Cell size and gap come from --github-cell and --github-cell-gap on .github-graph."
        code={`<GithubMap activity={githubActivity} />`}
      >
        <GithubMap activity={sampleActivity} />
      </Specimen>

      <Specimen
        name="Contributions lifeline"
        classes=".lifeline .lifeline-event"
        note="Vertical on mobile, horizontal on desktop, fed by timeline/timeline.yaml."
        code={`<Lifeline entries={getTimeline()} />`}
      >
        <Link href="/timeline">Open /timeline →</Link>
      </Specimen>
    </Section>

    <Section id="utilities" title="Utilities">
      <Specimen
        name="Layout & text helpers"
        classes=".flex .flex-col .items-* .justify-* .text-* .rounded"
        code={`<div className="flex items-center justify-between">…</div>`}
      >
        <div className="flex items-center justify-between kos-demo-flex">
          <span className="tag">.flex</span>
          <span className="tag">.items-center</span>
          <span className="tag">.justify-between</span>
        </div>
      </Specimen>
    </Section>
  </Page>
);

export default KosmosUI;
