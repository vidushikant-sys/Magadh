// Simple line-art of a Bihar temple spire (Mahabodhi-style) used as a heritage motif in the header.
export default function MahabodhiArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 220 110" fill="none" aria-hidden="true">
      <g stroke="#14401d" strokeWidth="1.6" strokeLinejoin="round" fill="#f9e3c0">
        <path d="M10 104h200" />
        <path d="M70 104V62h80v42" />
        <path d="M82 62V48h56v14" />
        <path d="M94 48V34h32v14" />
        <path d="M104 34V20h12v14" />
        <path d="M110 20V8" />
        <circle cx="110" cy="6" r="3" fill="#f58220" stroke="#f58220" />
        <path d="M100 104V86a10 10 0 0 1 20 0v18" fill="#fff" />
        <path d="M70 62l-10 8v34M150 62l10 8v34" />
        <path d="M56 104V80l-6-6-6 6v24" />
        <path d="M176 104V80l-6-6-6 6v24" />
      </g>
      <g fill="#2f7d3b" opacity=".85">
        <circle cx="22" cy="96" r="8" /><circle cx="200" cy="94" r="9" />
      </g>
    </svg>
  )
}
