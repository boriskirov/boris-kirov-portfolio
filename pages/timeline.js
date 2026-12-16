import { useEffect, useState } from "react";
import Image from "next/image";
import Page from "../components/Page";
import Lifeline from "../components/Lifeline/Lifeline";
import { getTimeline, withThumbnails } from "../lib/timeline";
import { homeUrl } from "../lib/timeline-host";

export async function getStaticProps() {
  return { props: { entries: await withThumbnails(getTimeline()) } };
}

export default function Timeline({ entries }) {
  // On the timeline subdomain "/" is this page, so home must be absolute.
  const [home, setHome] = useState("/");
  useEffect(() => setHome(homeUrl(window.location.hostname)), []);

  return (
    <Page
      title="Timeline"
      description="A running timeline of the things I've worked on, big and small."
      bare
      motion={false}
    >
      <a
        href={home}
        className="collapse-toggle-button lifeline-home"
        aria-label="Back to boriskirov.me"
        title="Back to boriskirov.me"
      >
        <Image
          src="/home.svg"
          alt=""
          width={18}
          height={18}
          className="side-button"
        />
      </a>
      <div className="lifeline-page">
        <Lifeline entries={entries} />
      </div>
    </Page>
  );
}
