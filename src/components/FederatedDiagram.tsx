export default function FederatedDiagram({ caption }: { caption: string }) {
  const devices = [
    { x: 20, y: 20, label: 'Device' },
    { x: 20, y: 90, label: 'Device' },
    { x: 20, y: 160, label: 'Device' },
  ];
  return (
    <figure className="federated-figure">
      <svg viewBox="0 0 520 220" width="100%" role="img" aria-labelledby="fed-title fed-desc">
        <title id="fed-title">Federated learning diagram</title>
        <desc id="fed-desc">
          Three devices send protected model updates to one aggregator. Raw data stays on each
          device.
        </desc>
        {devices.map((d) => (
          <g key={d.y}>
            <rect x={d.x} y={d.y} width="110" height="44" rx="6" fill="#ffffff" stroke="#500000" />
            <text x={d.x + 55} y={d.y + 27} textAnchor="middle" fontSize="14" fill="#211a1a">
              {d.label}
            </text>
            <line
              x1={d.x + 110}
              y1={d.y + 22}
              x2="340"
              y2="110"
              stroke="#b98a8a"
              strokeWidth="2"
            />
          </g>
        ))}
        <rect x="340" y="82" width="150" height="56" rx="6" fill="#500000" />
        <text x="415" y="106" textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffffff">
          Aggregator
        </text>
        <text x="415" y="126" textAnchor="middle" fontSize="12" fill="#ffffff">
          protected updates
        </text>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
