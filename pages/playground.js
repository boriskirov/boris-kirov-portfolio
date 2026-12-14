import Page from "../components/Page";
import AsciiField from "../components/AsciiField";

const Playground = () => (
  <Page
    title="Playground"
    description="My playground, the place where I explore the functional, visual and collaborative side of design."
    image="/meta-tag-playground.png"
    bare
  >
    <div className="ascii-page">
      <AsciiField mask="full" className="ascii-cover" />
    </div>
  </Page>
);

export default Playground;
