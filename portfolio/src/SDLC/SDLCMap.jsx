import "./SDLCMap.css";

const stages = [
  {
    id: "01",
    title: "Read the terrain",
    detail: "Constraints, legacy, data reality, and the people in the loop.",
    position: "northwest",
    phase: "DISCOVER",
  },
  {
    id: "02",
    title: "Reduce uncertainty",
    detail: "Probe assumptions early. Prototype the riskiest unknowns first.",
    position: "northeast",
    phase: "DE-RISK",
  },
  {
    id: "03",
    title: "Shape the system",
    detail: "Set boundaries, contracts, and failure paths before they sprawl.",
    position: "eastnorth",
    phase: "DESIGN",
  },
  {
    id: "04",
    title: "Build in slices",
    detail: "Ship a thin, working path. Keep each change easy to reason about.",
    position: "eastsouth",
    phase: "IMPLEMENT",
  },
  {
    id: "05",
    title: "Test against reality",
    detail: "Try bad inputs, slow dependencies, retries, and integration edges.",
    position: "southeast",
    phase: "VALIDATE",
  },
  {
    id: "06",
    title: "Make it operable",
    detail: "Add useful signals, actionable alerts, and a way back out.",
    position: "southwest",
    phase: "OPERATE",
  },
  {
    id: "07",
    title: "Release and watch",
    detail: "Roll out deliberately. Check what the system does in the wild.",
    position: "westsouth",
    phase: "RELEASE",
  },
  {
    id: "08",
    title: "Learn and adapt",
    detail: "Turn incidents, usage, and feedback into the next iteration.",
    position: "westnorth",
    phase: "LEARN",
  },
];

const SDLCMap = () => (
  <div className="sdlc-map" role="group" aria-label="My software development lifecycle">
    <svg className="sdlc-route" viewBox="0 0 1000 1000" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sdlc-route-gradient" x1="120" y1="120" x2="880" y2="880" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--secondary-accent)" stopOpacity=".44" />
          <stop offset=".52" stopColor="var(--primary-accent)" stopOpacity=".9" />
          <stop offset="1" stopColor="var(--secondary-accent)" stopOpacity=".44" />
        </linearGradient>
        <marker id="sdlc-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M1 1L6 4L1 7" stroke="var(--primary-accent)" strokeWidth="1.2" fill="none" />
        </marker>
      </defs>
      <path className="sdlc-route-base" d="M375 95H625C780 95 905 220 905 375V625C905 780 780 905 625 905H375C220 905 95 780 95 625V375C95 220 220 95 375 95Z" />
      <path className="sdlc-route-flow" d="M375 95H625C780 95 905 220 905 375V625C905 780 780 905 625 905H375C220 905 95 780 95 625V375C95 220 220 95 375 95Z" pathLength="1000" />
      <path className="sdlc-feedback" d="M840 565C760 735 608 812 505 817" markerEnd="url(#sdlc-arrow)" />
      <circle className="sdlc-packet sdlc-packet-one" r="4"><animateMotion dur="19s" repeatCount="indefinite" path="M375 95H625C780 95 905 220 905 375V625C905 780 780 905 625 905H375C220 905 95 780 95 625V375C95 220 220 95 375 95Z" /></circle>
      <circle className="sdlc-packet sdlc-packet-two" r="2.5"><animateMotion dur="19s" begin="-9.5s" repeatCount="indefinite" path="M375 95H625C780 95 905 220 905 375V625C905 780 780 905 625 905H375C220 905 95 780 95 625V375C95 220 220 95 375 95Z" /></circle>
    </svg>

    {stages.map((stage) => (
      <div key={stage.id} className={`sdlc-stage sdlc-stage--${stage.position}`}>
        <span className="sdlc-stage-number">{stage.id} <span>{stage.phase}</span></span>
        <h3>{stage.title}</h3>
        <p>{stage.detail}</p>
      </div>
    ))}

    <div className="sdlc-core" aria-hidden="true">
      <div className="sdlc-core-orbit sdlc-core-orbit--outer" />
      <div className="sdlc-core-orbit sdlc-core-orbit--inner" />
      <div className="sdlc-core-cube">
        <span className="sdlc-cube-face sdlc-cube-face--front" />
        <span className="sdlc-cube-face sdlc-cube-face--back" />
        <span className="sdlc-cube-face sdlc-cube-face--right" />
        <span className="sdlc-cube-face sdlc-cube-face--left" />
        <span className="sdlc-cube-face sdlc-cube-face--top" />
        <span className="sdlc-cube-face sdlc-cube-face--bottom" />
        <span className="sdlc-cube-core" />
      </div>
      <span className="sdlc-core-kicker">A LIVING SYSTEM</span>
      <strong>Ship <i>→</i><br />Observe <i>→</i><br /><em>Improve</em></strong>
      <span className="sdlc-core-caption">release is a checkpoint</span>
    </div>
  </div>
);

export default SDLCMap;
