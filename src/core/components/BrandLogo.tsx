/**
 * Marchio SVG personalizzato "iNpara":
 * la "N" maiuscola è disegnata come uno scarabocchio nervoso/espressivo ("andare in para"),
 * incorniciata da una griglia costruttiva di precisione con i 4 colori IIS Valdichiana in sovrastampa.
 */
export function BrandLogo() {
  return (
    <div className="flex items-center gap-3.5 shrink-0">
      <svg
        viewBox="0 0 116 40"
        className="h-9 w-auto shrink-0"
        role="img"
        aria-label="Logo iNpara"
      >
        {/* Griglia costruttiva di precisione con i 4 colori della scuola in sovrastampa */}
        <g className="blend-overprint">
          {/* Modulo Giallo Ocra */}
          <rect x="19" y="5" width="22" height="24" fill="#F2B23E" fillOpacity="0.24" />
          {/* Modulo Ciano traslato */}
          <rect x="27" y="9" width="22" height="24" fill="#1796D4" fillOpacity="0.22" />
          {/* Filetti tecnici Smeraldo e Corallo */}
          <line x1="16" y1="9" x2="52" y2="9" stroke="#079964" strokeWidth="1" strokeOpacity="0.7" />
          <line x1="16" y1="29" x2="52" y2="29" stroke="#E32B40" strokeWidth="1" strokeOpacity="0.7" />
          <line x1="21" y1="3" x2="21" y2="36" stroke="#1796D4" strokeWidth="0.9" strokeOpacity="0.65" />
          <line x1="45" y1="3" x2="45" y2="36" stroke="#F2B23E" strokeWidth="0.9" strokeOpacity="0.85" />
          {/* Segni di registro agli incroci */}
          <circle cx="21" cy="9" r="1.4" fill="#333333" />
          <circle cx="45" cy="29" r="1.4" fill="#333333" />
        </g>

        {/* Lettera 'i' */}
        <circle cx="9.5" cy="12" r="2.2" fill="#333333" />
        <rect x="7.6" y="17" width="3.8" height="12" fill="#333333" />

        {/* Scarabocchio espressivo 'N' incorniciato nella gabbia */}
        <path
          d="M 22 29 C 22 21, 21.5 13, 22.4 9.5 C 23.2 12.2, 24.4 17.5, 25.5 23 C 26 19.5, 27.2 12.5, 28.4 10.2 C 29.8 14.5, 32.5 22, 34.4 27.5 C 35.4 23.2, 36.2 14.2, 37.8 9.8 C 39.2 14.2, 41 22.8, 42.6 28.5 C 43.8 22.5, 44.2 14.2, 44.6 9.5"
          fill="none"
          stroke="#333333"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tratto nervoso di tensione sovrapposto in Corallo */}
        <path
          d="M 23.8 27.5 L 27.5 11.5 L 33.8 26.8 L 38.2 10.8 L 43.2 27.8"
          fill="none"
          stroke="#E32B40"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="blend-overprint"
        />

        {/* 'para' tipografica rigorosa */}
        <text
          x="55"
          y="29"
          fill="#333333"
          fontSize="21"
          fontWeight="700"
          fontFamily="Space Grotesk, sans-serif"
          letterSpacing="-0.03em"
        >
          para
        </text>
      </svg>

      <div className="hidden sm:flex items-center gap-2 text-xs text-[#666666] whitespace-nowrap shrink-0 border-l border-[#E0DAD0] pl-3.5">
        <span className="font-medium text-[#333333]">IIS Valdichiana</span>
        <span aria-hidden="true">·</span>
        <span>Grafica &amp; Comunicazione</span>
      </div>
    </div>
  );
}
