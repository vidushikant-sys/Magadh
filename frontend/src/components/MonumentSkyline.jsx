// Bihar's monuments as one silhouette strip: Golghar (Patna), Mahabodhi Temple (Bodh Gaya), Sher Shah Suri's Tomb (Sasaram),
// Nalanda ruins and Takht Sri Patna Sahib. Fills use the theme's accent scale, so the strip recolours with the app.
const Wheat = ({ x, h = 46 }) => (
  <g transform={`translate(${x} 240)`} className="stroke-forest-600" strokeWidth="1.6" fill="none" strokeLinecap="round">
    <path d={`M0 0V-${h}`} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <path d={`M0 -${h - 6 - i * 7}q-6 -5 -7 -11`} />
        <path d={`M0 -${h - 6 - i * 7}q6 -5 7 -11`} />
      </g>
    ))}
  </g>
)

export default function MonumentSkyline({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g className="fill-forest-700">
        {/* Golghar: beehive granary with two spiral stairways */}
        <path d="M96 240V222H316V240Z" />
        <path d="M120 222C120 112 172 58 206 42C240 58 292 112 292 222Z" />
        <rect x="198" y="20" width="16" height="24" rx="2" />
        <circle cx="206" cy="15" r="7" />
        {/* Mahabodhi Temple: pyramidal spire, four corner turrets */}
        <path d="M452 240V212H700V240Z" />
        <path d="M498 212L514 156H638L654 212Z" />
        <path d="M520 156L534 110H618L632 156Z" />
        <path d="M540 110L552 72H600L612 110Z" />
        <path d="M556 72L566 42H586L596 72Z" />
        <ellipse cx="576" cy="38" rx="14" ry="7" />
        <rect x="572" y="14" width="8" height="18" />
        <circle cx="576" cy="11" r="5" />
        <path d="M462 212V176L480 142L498 176V212Z" />
        <path d="M654 212V176L672 142L690 176V212Z" />
        <circle cx="480" cy="138" r="5" /><circle cx="672" cy="138" r="5" />
        {/* Sher Shah Suri's Tomb: octagonal tomb standing in a lake, chhatris at the corners */}
        <path d="M806 240V222H1058V240Z" />
        <path d="M834 222V176H1030V222Z" />
        <path d="M862 176V146H1002V176Z" />
        <path d="M884 146C884 96 932 78 932 78C932 78 980 96 980 146Z" />
        <rect x="926" y="52" width="12" height="28" /><circle cx="932" cy="48" r="6" />
        {[838, 1002].map((x) => (
          <g key={x}><path d={`M${x} 176V154H${x + 24}V176Z`} /><path d={`M${x - 2} 154a14 14 0 0 1 28 0Z`} /></g>
        ))}
        {/* Nalanda: stepped stupa and broken monastery walls with arched cells */}
        <path d="M1154 240L1180 196H1296L1322 240Z" />
        <path d="M1190 196L1210 156H1268L1288 196Z" />
        <path d="M1220 156L1234 124H1244L1258 156Z" />
        <path d="M1326 240V204L1340 196L1352 204L1366 190L1380 200L1396 192L1412 204V240Z" />
        <path d="M1416 240V208L1428 200L1440 210L1452 202V240Z" />
        {/* Takht Sri Patna Sahib: domes and chhatris */}
        <path d="M1486 240V196H1590V240Z" />
        <path d="M1514 196a24 24 0 0 1 48 0Z" /><rect x="1534" y="150" width="4" height="22" /><circle cx="1538" cy="148" r="5" />
        {[1494, 1570].map((x) => (<g key={x}><path d={`M${x} 196a10 10 0 0 1 20 0Z`} /></g>))}
      </g>
      {/* openings cut out in the page colour */}
      <g className="fill-paper">
        {[536, 560, 584].map((x) => <path key={x} d={`M${x} 240V222a12 12 0 0 1 24 0V240Z`} />)}
        {[552, 588].map((x) => <path key={x} d={`M${x} 190v-14a8 8 0 0 1 16 0v14Z`} />)}
        {[860, 906, 952, 998].map((x) => <path key={x} d={`M${x} 222v-24a10 10 0 0 1 20 0v24Z`} />)}
        {[1340, 1366, 1392].map((x) => <path key={x} d={`M${x} 240v-20a8 8 0 0 1 16 0v20Z`} />)}
        {[1500, 1520, 1546, 1566].map((x) => <path key={x} d={`M${x} 240v-20a7 7 0 0 1 14 0v20Z`} />)}
      </g>
      {/* Golghar stairways */}
      <path d="M112 222Q132 130 198 60M300 222Q280 130 214 60" className="stroke-paper" strokeWidth="5" strokeDasharray="4 4" fill="none" opacity=".75" />
      {/* lake ripples under the tomb */}
      <path d="M800 236q14 -6 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0" className="stroke-paper" strokeWidth="2" fill="none" opacity=".8" />
      {[352, 396, 726, 770, 1090, 1130, 1470].map((x, i) => <Wheat key={x} x={x} h={40 + (i % 3) * 8} />)}
      <path d="M0 238H1600" className="stroke-forest-700" strokeWidth="4" />
    </svg>
  )
}
