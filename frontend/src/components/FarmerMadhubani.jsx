// Madhubani-style painting of a Bihari kisan ploughing with a pair of bullocks under the sun, flanked by peacocks, fish and lotus.
// Hand-drawn as SVG (no external image), in the traditional red / yellow / indigo / green palette with bold black outlines.
const K = '#1b1b1b', RED = '#c8281f', YEL = '#f5b021', CREAM = '#fdecbd', IND = '#25327a', GRN = '#2f8a3b', DGRN = '#1d5e2a', SKIN = '#c98a4b', ORG = '#ee7d1a'

const Peacock = ({ x, y, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke={K} strokeWidth="1.6" strokeLinejoin="round">
    {[-70, -45, -20, 5, 30, 55, 80].map((a, i) => (
      <g key={a} transform={`rotate(${a - 90} 0 20)`}>
        <ellipse cx="0" cy="-26" rx="9" ry="26" fill={i % 2 ? GRN : IND} />
        <circle cx="0" cy="-40" r="5.5" fill={YEL} /><circle cx="0" cy="-40" r="2.4" fill={RED} />
      </g>
    ))}
    <path d="M-14 22C-24 50-10 62 0 62C10 62 24 50 14 22C8 14-8 14-14 22Z" fill={IND} />
    <path d="M-8 30c4 6 12 6 16 0M-9 40c5 7 13 7 18 0" fill="none" stroke={YEL} />
    <path d="M0 18C2 4 10-2 12-10" fill="none" stroke={IND} strokeWidth="6" strokeLinecap="round" />
    <circle cx="13" cy="-13" r="7" fill={IND} />
    <path d="M19-14l9 3-9 3Z" fill={ORG} />
    <circle cx="14" cy="-14" r="1.6" fill={CREAM} stroke="none" />
    <path d="M11-20l-3-9M14-21l0-10M17-20l3-8" fill="none" /><circle cx="8" cy="-30" r="1.8" fill={RED} /><circle cx="14" cy="-32" r="1.8" fill={RED} /><circle cx="20" cy="-29" r="1.8" fill={RED} />
    <path d="M-4 62v14M4 62v14" fill="none" />
  </g>
)

const Fish = ({ x, y, flip, c = RED }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke={K} strokeWidth="1.6" strokeLinejoin="round">
    <path d="M-34 0C-20-20 14-20 28 0C14 20-20 20-34 0Z" fill={c} />
    <path d="M28 0L46-14V14Z" fill={YEL} />
    <path d="M-6-16L4-26L12-14Z" fill={YEL} />
    {[-16, -6, 4, 14].map((px) => <path key={px} d={`M${px} -9a9 9 0 0 1 0 18`} fill="none" stroke={CREAM} />)}
    <circle cx="-22" cy="-3" r="5" fill={CREAM} /><circle cx="-22" cy="-3" r="2" fill={K} />
    {[-14, -2, 10].map((px) => <circle key={px} cx={px} cy="0" r="1.6" fill={CREAM} stroke="none" />)}
  </g>
)

const Bullock = ({ x, y, body, accent, back }) => (
  <g transform={`translate(${x} ${y})`} stroke={K} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    {/* legs */}
    {[-34, -18, 22, 38].map((lx, i) => <path key={lx} d={`M${lx} 16V${52 - (i % 2) * 2}`} stroke={K} strokeWidth="7" fill="none" />)}
    {[-34, -18, 22, 38].map((lx, i) => <path key={'h' + lx} d={`M${lx - 4} ${52 - (i % 2) * 2}h8`} stroke={RED} strokeWidth="4" />)}
    <path d="M-52-4C-70-8-74 8-70 22" fill="none" strokeWidth="2.4" /><path d="M-70 22l-5 8 8-2Z" fill={K} />
    <ellipse cx="0" cy="0" rx="56" ry="26" fill={body} />
    <path d="M-30-22C-26-44 0-44 6-20Z" fill={body} />
    <path d="M44-14C70-24 88-6 80 12C70 22 50 18 40 8Z" fill={body} />
    <path d="M84 4c8-2 12 2 10 8-3 5-9 5-13 1Z" fill={accent} />
    <path d="M64-16C60-34 70-42 80-36" fill="none" strokeWidth="3.5" /><path d="M62-14C66-30 56-40 48-34" fill="none" strokeWidth="3.5" />
    <circle cx="68" cy="-2" r="4.2" fill={CREAM} /><circle cx="69" cy="-2" r="1.8" fill={K} />
    <path d="M40-10C36 10 38 24 44 28" fill="none" stroke={RED} strokeWidth="5" />
    {/* painted patterns on the flank */}
    {[-34, -18, -2, 14, 30].map((cx) => [-10, 2, 14].map((cy) => <circle key={cx + '' + cy} cx={cx} cy={cy} r="2.4" fill={accent} stroke="none" />))}
    <path d="M-44 8Q-10 24 30 8" fill="none" stroke={accent} strokeWidth="2.6" />
    {!back && <path d="M-6-22h22" stroke={RED} strokeWidth="6" />}
  </g>
)

const Farmer = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} stroke={K} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    {/* legs, feet */}
    <path d="M-8 78l-6 34M8 78l10 34" fill="none" stroke={K} strokeWidth="8" />
    <path d="M-8 78l-6 34M8 78l10 34" fill="none" stroke={SKIN} strokeWidth="5" />
    <path d="M-22 114h14M12 114h16" stroke={K} strokeWidth="5" />
    {/* dhoti */}
    <path d="M-18 52H18L26 96H-24Z" fill={CREAM} />
    <path d="M-18 64H18M-20 76H21M-22 88H24" fill="none" stroke={IND} strokeWidth="1.6" strokeDasharray="2 4" />
    {/* kurta */}
    <path d="M-17 6C-18 20-18 40-18 54H18C18 40 18 20 17 6Z" fill="#fff6e0" />
    <path d="M-12 14h24M-14 26h28M-14 38h28" fill="none" stroke={RED} strokeWidth="1.5" strokeDasharray="1 4" />
    {/* gamchha over shoulder */}
    <path d="M-17 6L12 44" fill="none" stroke={RED} strokeWidth="9" />
    <path d="M-15 8L12 44" fill="none" stroke={YEL} strokeWidth="1.5" strokeDasharray="3 3" />
    {/* arm to plough handle */}
    <path d="M14 14C28 22 36 34 46 40" fill="none" stroke={K} strokeWidth="9" />
    <path d="M14 14C28 22 36 34 46 40" fill="none" stroke="#fff6e0" strokeWidth="6" />
    <circle cx="48" cy="42" r="5" fill={SKIN} />
    {/* head, pagri */}
    <path d="M-5 0h10v8h-10Z" fill={SKIN} />
    <circle cx="0" cy="-8" r="15" fill={SKIN} />
    <path d="M-17-10C-18-30 18-30 17-10C10-18-10-18-17-10Z" fill={RED} />
    <path d="M-15-16C-4-24 8-24 15-16M-14-21C-4-28 8-28 14-21" fill="none" stroke={YEL} strokeWidth="1.6" />
    <path d="M17-14C26-12 30-4 24 2L19-6Z" fill={RED} />
    <path d="M-2-9c3-4 9-4 12 0c-3 4-9 4-12 0Z" fill={CREAM} /><circle cx="5" cy="-9" r="1.8" fill={K} />
    <path d="M5-1c5 2 9 1 11-2" fill="none" strokeWidth="2.2" />
    <path d="M1 0c2 3 8 3 10 0" fill="none" strokeWidth="1.4" />
  </g>
)

export default function FarmerMadhubani({ className = '', title = 'Madhubani painting of a Bihari farmer ploughing with bullocks' }) {
  const rays = Array.from({ length: 24 }, (_, i) => i)
  const flowers = [34, 74, 114, 154, 194, 234, 274, 314, 354, 394, 434, 474, 514, 554]
  return (
    <svg className={className} viewBox="0 0 600 340" role="img" aria-label={title}>
      <defs><clipPath id="mb-clip"><rect x="14" y="14" width="572" height="312" rx="6" /></clipPath></defs>
      <rect width="600" height="340" rx="10" fill={RED} />
      <rect x="6" y="6" width="588" height="328" rx="8" fill={CREAM} stroke={K} strokeWidth="2" />
      <g clipPath="url(#mb-clip)">
        {/* sky */}
        <rect x="14" y="14" width="572" height="210" fill="#ffe29a" />
        <rect x="14" y="150" width="572" height="74" fill="#fdd36e" opacity=".55" />
        {/* sun */}
        <g transform="translate(300 98)" stroke={K} strokeWidth="1.6" strokeLinejoin="round">
          {rays.map((i) => <path key={i} transform={`rotate(${i * 15})`} d="M-7-46L0-76L7-46Z" fill={i % 2 ? RED : ORG} />)}
          <circle r="47" fill={YEL} /><circle r="37" fill="none" strokeDasharray="2 5" />
          <circle r="26" fill={RED} /><circle r="14" fill={CREAM} /><circle r="5" fill={RED} />
          {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} transform={`rotate(${a}) translate(32 0)`} r="2.6" fill={CREAM} stroke="none" />)}
        </g>
        {/* clouds (madhubani style: scalloped ovals) */}
        {[[120, 56], [480, 52]].map(([cx, cy]) => (
          <g key={cx} stroke={K} strokeWidth="1.4" fill="#fff">
            <path d={`M${cx - 34} ${cy}a12 12 0 0 1 12-12a14 14 0 0 1 24-4a14 14 0 0 1 22 8a10 10 0 0 1 0 8Z`} />
            <path d={`M${cx - 20} ${cy - 6}h38M${cx - 14} ${cy - 11}h26`} fill="none" stroke={IND} strokeDasharray="2 3" />
          </g>
        ))}
        {/* distant temple (Mahabodhi) */}
        <g transform="translate(300 214)" stroke={K} strokeWidth="1.4" fill="#e8b27a">
          <path d="M-38 0L-30-22H30L38 0Z" /><path d="M-24-22L-17-44H17L24-22Z" /><path d="M-12-44L-7-62H7L12-44Z" /><path d="M-4-62V-74h8V-62Z" /><circle cx="0" cy="-77" r="3.5" fill={RED} />
          <path d="M-8 0v-12a8 8 0 0 1 16 0V0Z" fill={IND} />
        </g>
        {/* fields */}
        <rect x="14" y="214" width="572" height="112" fill={GRN} />
        {[222, 236, 250, 264, 278, 292, 306].map((fy, i) => (
          <path key={fy} d={`M14 ${fy}q${20 + i * 2} -7 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0`} fill="none" stroke={i % 2 ? DGRN : '#8fcf6a'} strokeWidth="2.4" />
        ))}
        {/* wheat/flowers along the field edge */}
        {flowers.map((fx, i) => (
          <g key={fx} transform={`translate(${fx} ${318 - (i % 3) * 6})`} stroke={K} strokeWidth="1.2">
            <path d="M0 0V-18" fill="none" /><ellipse cx="0" cy="-22" rx="3.6" ry="6" fill={i % 2 ? YEL : RED} />
            <path d="M0-6q-7-3-8-9M0-6q7-3 8-9" fill="none" />
          </g>
        ))}
        {/* tree (banana) right */}
        <g transform="translate(548 212)" stroke={K} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M-5 0L-3-70H3L5 0Z" fill="#a8743a" />
          {[-60, -30, 0, 30, 60].map((a) => <path key={a} transform={`translate(0 -72) rotate(${a})`} d="M0 0C-16-10-18-40 0-62C18-40 16-10 0 0Z" fill={a % 60 ? GRN : DGRN} />)}
          <path d="M3-66c8 4 10 14 6 20c-6-4-8-12-6-20Z" fill={RED} />
        </g>
        {/* lotus (left) */}
        <g transform="translate(56 262)" stroke={K} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M0 0C-4-20-4-36 0-50" fill="none" strokeWidth="3" stroke={DGRN} />
          <path d="M0-38C-22-40-30-58-24-66C-10-62-2-52 0-38ZM0-38C22-40 30-58 24-66C10-62 2-52 0-38Z" fill="#f48fb1" />
          <path d="M0-38C-10-48-10-66 0-78C10-66 10-48 0-38Z" fill="#ec5f8f" />
          <path d="M0-38C-28-34-40-46-38-56C-22-56-8-50 0-38ZM0-38C28-34 40-46 38-56C22-56 8-50 0-38Z" fill="#f8b6cd" />
          <path d="M-6 0C-30-4-34 8-24 10C-14 8-6 4-6 0Z" fill={DGRN} />
        </g>
        <Peacock x={92} y={118} />
        <Peacock x={508} y={104} flip />
        {/* the kisan, plough and bullocks */}
        <g>
          <path d="M268 262L316 238" stroke={K} strokeWidth="8" strokeLinecap="round" />
          <path d="M268 262L316 238" stroke="#b07a3c" strokeWidth="5" strokeLinecap="round" />
          <path d="M252 246L270 270L286 276L266 262Z" fill="#8a8f98" stroke={K} strokeWidth="1.6" />
          <path d="M266 262L296 246" stroke={K} strokeWidth="3" />
          <path d="M252 232L270 262" stroke="#b07a3c" strokeWidth="5" strokeLinecap="round" />
          <path d="M316 238H352" stroke={K} strokeWidth="9" strokeLinecap="round" />
          <path d="M316 238H352" stroke="#b07a3c" strokeWidth="6" strokeLinecap="round" />
          <Bullock x={408} y={238} body="#d9c3a0" accent={IND} back />
          <Bullock x={394} y={252} body="#fff7e6" accent={RED} />
          <Farmer x={226} y={176} />
        </g>
        {/* fish + border motifs */}
        <Fish x={104} y={306} />
        <Fish x={496} y={306} flip c={IND} />
        {Array.from({ length: 24 }, (_, i) => <path key={'t' + i} d={`M${20 + i * 24} 14l12 12l12-12Z`} fill={i % 3 === 0 ? RED : i % 3 === 1 ? IND : GRN} stroke={K} strokeWidth="1" />)}
      </g>
      <rect x="14" y="14" width="572" height="312" rx="6" fill="none" stroke={K} strokeWidth="2.4" />
      <rect x="20" y="20" width="560" height="300" rx="4" fill="none" stroke={RED} strokeWidth="1.2" strokeDasharray="3 4" />
    </svg>
  )
}
