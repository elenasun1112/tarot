interface CardBackProps {
  className?: string
  active?: boolean
}

export function CardBack({ className = '', active = false }: CardBackProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-gradient-to-b from-[#131d36] via-[#0e1629] to-[#0a1020] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-colors ${
        active ? 'border-[#e8cc8f]/85 shadow-[0_0_24px_rgba(212,176,106,0.28)]' : 'border-[#d4b06a]/35'
      } ${className}`}
    >
      <svg
        viewBox="0 0 120 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Outer fine double frame */}
        <rect x="6" y="6" width="108" height="188" rx="6" stroke="#d4b06a" strokeOpacity="0.45" strokeWidth="0.9" />
        <rect x="11" y="11" width="98" height="178" rx="4" stroke="#d4b06a" strokeOpacity="0.22" strokeWidth="0.6" />

        {/* Corner stars */}
        <path d="M20 21L21 24L24 25L21 26L20 29L19 26L16 25L19 24L20 21Z" fill="#d4b06a" fillOpacity="0.55" />
        <path d="M100 21L101 24L104 25L101 26L100 29L99 26L96 25L99 24L100 21Z" fill="#d4b06a" fillOpacity="0.55" />
        <path d="M20 171L21 174L24 175L21 176L20 179L19 176L16 175L19 174L20 171Z" fill="#d4b06a" fillOpacity="0.55" />
        <path d="M100 171L101 174L104 175L101 176L100 179L99 176L96 175L99 174L100 171Z" fill="#d4b06a" fillOpacity="0.55" />

        {/* Top & bottom vertical axis */}
        <line x1="60" y1="20" x2="60" y2="56" stroke="#d4b06a" strokeOpacity="0.28" strokeWidth="0.7" />
        <line x1="60" y1="144" x2="60" y2="180" stroke="#d4b06a" strokeOpacity="0.28" strokeWidth="0.7" />

        {/* Center geometric diamond */}
        <path d="M60 44L92 100L60 156L28 100Z" stroke="#d4b06a" strokeOpacity="0.38" strokeWidth="0.8" />
        <circle cx="60" cy="100" r="28" stroke="#d4b06a" strokeOpacity="0.3" strokeWidth="0.7" />
        <circle cx="60" cy="100" r="19" stroke="#d4b06a" strokeOpacity="0.48" strokeWidth="0.8" strokeDasharray="2 3" />

        {/* Crescent + star motif */}
        <path
          d="M64 89C57.5 89.2 53 94 53 100C53 106 57.5 110.8 64 111C59 113.2 52.8 111 50.2 105.8C47.6 100.6 49.5 94.1 54.6 91C57.5 89.2 60.8 88.6 64 89Z"
          fill="#d4b06a"
          fillOpacity="0.72"
        />
        <path
          d="M67 94L68.4 98.2L72.6 99.6L68.4 101L67 105.2L65.6 101L61.4 99.6L65.6 98.2L67 94Z"
          fill="#f0d8a8"
          fillOpacity="0.85"
        />

        {/* Delicate rays */}
        <circle cx="60" cy="36" r="1.4" fill="#d4b06a" fillOpacity="0.6" />
        <circle cx="60" cy="164" r="1.4" fill="#d4b06a" fillOpacity="0.6" />
      </svg>
    </div>
  )
}
