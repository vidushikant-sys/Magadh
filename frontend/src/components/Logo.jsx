export default function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Magadha Acrelytics logo">
      <circle cx="24" cy="24" r="23" fill="#fff7e8" stroke="#f58220" strokeWidth="1.5" />
      <path d="M24 40V18" stroke="#14401d" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 22c-6 0-9-4-9-9 6 0 9 3 9 9zM24 28c6 0 9-4 9-9-6 0-9 3-9 9z" fill="#2f7d3b" />
      <path d="M24 16c-3-2-3-6 0-9 3 3 3 7 0 9z" fill="#f58220" />
      <path d="M12 37c4 3 8 4 12 4s8-1 12-4" fill="none" stroke="#138808" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
