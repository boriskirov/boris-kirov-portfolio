import Image from "next/image";
import boris from "../../public/boris.json";

// Company logos live in /public; one entry per employer.
const LOGOS = {
  Elastic: "/elastic.png",
  Miro: "/miro.png",
  INFO: "/info.jpg",
  SoftServe: "/softserve.jpg",
  Despark: "/despark.jpg",
};

// "Senior Product Designer - Streams & Significant Events"
//   → title "Senior Product Designer", focus "Streams & Significant Events".
const splitRole = (role) => {
  const [title, ...focus] = role.split(" - ");
  return { title, focus: focus.join(" - ") };
};

/**
 * Career as a track: one rail, a dot per job. Each row reads
 * number, "Company • dates", then the role with its logo and focus area.
 */
const Timeline = () => (
  <div className="career-track" aria-label="Career timeline">
    <p className="career-kicker">Career timeline</p>
    <ol className="career-rows">
      {boris.experience.map(({ id, company, role, dates }, i) => {
        const { title, focus } = splitRole(role);
        return (
          <li className="career-row" key={id}>
            <span className="career-no">{String(i + 1).padStart(2, "0")}</span>
            <div className="career-copy">
              <p className="career-label">
                {company} • {dates}
              </p>
              <h3>
                {LOGOS[company] && (
                  <Image
                    src={LOGOS[company]}
                    width={24}
                    height={24}
                    className="career-logo"
                    alt=""
                  />
                )}
                {title}
              </h3>
              {focus && <p className="career-focus">{focus}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  </div>
);

export default Timeline;
