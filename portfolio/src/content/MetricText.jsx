const METRIC_PATTERN = /(\b\d+(?:\.\d+)?(?:B(?:[–-]\d+(?:\.\d+)?B)?|%\+?|\+)?)(?!\w)/g;

// Preserve the CMS text while making numerical outcomes easier to scan.
export default function MetricText({ text }) {
  return String(text ?? "").split(METRIC_PATTERN).map((part, index) =>
    index % 2 === 1 ? (
      <strong className="metric-emphasis" key={index}>{part}</strong>
    ) : part,
  );
}
