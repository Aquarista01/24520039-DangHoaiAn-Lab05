export function EvidenceCard({ item }) {
  return <article className="panel record"><p className="eyebrow">{item.tag}</p><h3>{item.title}</h3>
    <p>{item.description}</p><dl><dt>Player</dt><dd>{item.player}</dd><dt>Stage</dt><dd>{item.tournamentStage}</dd>
    <dt>Capture</dt><dd>{item.fps} fps</dd></dl></article>;
}
