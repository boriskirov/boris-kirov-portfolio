import Image from "next/image";

import Card from "../Card";
import data from "./data";

const Toolbox = () => (
  <div className="contentWrapper">
    {data.map((tool) => (
      <Card
        as="a"
        variant="row"
        key={tool.name}
        href={tool.url}
        target="_blank"
        rel="noreferrer"
      >
        <div>
          <Image width={48} height={48} alt={tool.name} src={tool.image} />
          <h6 className="heading-md">{tool.name}</h6>
        </div>
        <small className="tag">{tool.category}</small>
      </Card>
    ))}
  </div>
);

export default Toolbox;
