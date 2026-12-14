import Image from "next/image";

import Page from "../components/Page";
import Timeline from "../components/Timeline/Timeline";
import boris from "../public/boris.json";

const About = () => (
  <Page title="About" image="/me.png">
    <h1 className="heading-2xl">Здрасти,</h1>
    <div className="contentWrapper">
      <section className="career">
        <div className="career-head">
          <Image
            src="/me.png"
            alt="About me photo"
            width="0"
            height="0"
            sizes="(max-width: 700px) 100vw, 240px"
            className="career-photo"
          />
          <div className="career-intro">
            <p>
              Hey, I'm {boris.firstName} a {boris.profession}. Working remotely,
              currently living in {boris.location.city},{" "}
              {boris.location.country}.
            </p>
            {boris.longIntro.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
        <Timeline />
      </section>
    </div>
  </Page>
);

export default About;
