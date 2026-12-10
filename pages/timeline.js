import Page from "../components/Page";
import Lifeline from "../components/Lifeline/Lifeline";
import { getTimeline } from "../lib/timeline";

export async function getStaticProps() {
  return { props: { entries: getTimeline() } };
}

export default function Timeline({ entries }) {
  return (
    <Page
      title="Timeline"
      description="A running timeline of the things I've worked on, big and small."
      bare
      motion={false}
    >
      <div className="lifeline-page">
        <Lifeline entries={entries} />
      </div>
    </Page>
  );
}
