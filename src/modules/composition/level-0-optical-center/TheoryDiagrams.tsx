interface TheoryDiagramProps {
  diagramId: string;
}

export function OpticalTheoryDiagram({ diagramId }: TheoryDiagramProps) {
  if (diagramId === 'diagram-gravity') {
    return (
      <svg
        viewBox="0 0 420 230"
        className="w-full h-auto bg-[#FAF7F2] border border-[#E0DAD0]"
        role="img"
        aria-label="Confronto tra centro matematico che appare caduto e centro ottico equilibrato"
      >
        {/* Griglia tecnica di sfondo */}
        <defs>
          <pattern id="tech-grid-1" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E0DAD0" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="420" height="230" fill="url(#tech-grid-1)" />

        {/* Sinistra: Centro Geometrico (50%) */}
        <g transform="translate(38, 22)">
          <rect x="0" y="0" width="136" height="172" fill="#FFFFFF" stroke="#333333" strokeWidth="1.2" />
          {/* Assi geometrici */}
          <line x1="68" y1="0" x2="68" y2="172" stroke="#E0DAD0" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="0" y1="86" x2="136" y2="86" stroke="#E32B40" strokeDasharray="3 3" strokeWidth="1" />
          {/* Cerchio al 50% */}
          <circle cx="68" cy="86" r="24" fill="#E32B40" className="blend-overprint" />
          {/* Freccia gravità visiva */}
          <path d="M 68 118 L 68 139" stroke="#333333" strokeWidth="1.4" />
          <path d="M 63 134 L 68 140 L 73 134" fill="none" stroke="#333333" strokeWidth="1.4" />
          <text x="68" y="158" textAnchor="middle" fill="#E32B40" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
            50% MAT. (CADE)
          </text>
        </g>

        {/* Destra: Centro Ottico (~46%) */}
        <g transform="translate(246, 22)">
          <rect x="0" y="0" width="136" height="172" fill="#FFFFFF" stroke="#333333" strokeWidth="1.2" />
          <line x1="68" y1="0" x2="68" y2="172" stroke="#E0DAD0" strokeDasharray="3 3" strokeWidth="1" />
          {/* Linea 50% riferimento */}
          <line x1="0" y1="86" x2="136" y2="86" stroke="#E0DAD0" strokeDasharray="3 3" strokeWidth="1" />
          {/* Linea ottica al 45.5% */}
          <line x1="0" y1="77" x2="136" y2="77" stroke="#079964" strokeWidth="1" />
          {/* Cerchio sollevato otticamente */}
          <circle cx="68" cy="77" r="24" fill="#1796D4" className="blend-overprint" />
          {/* Quota spostamento */}
          <line x1="112" y1="77" x2="112" y2="86" stroke="#079964" strokeWidth="1.5" />
          <text x="116" y="84" fill="#079964" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            -4%
          </text>
          <text x="68" y="158" textAnchor="middle" fill="#079964" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
            46% OTTICO (STABILE)
          </text>
        </g>

        {/* Etichetta inferiore */}
        <text x="210" y="216" textAnchor="middle" fill="#666666" fontSize="10" fontFamily="DM Sans, sans-serif">
          L'occhio percepisce maggiore spazio sopra rispetto al margine inferiore
        </text>
      </svg>
    );
  }

  if (diagramId === 'diagram-optical-zone') {
    return (
      <svg
        viewBox="0 0 420 230"
        className="w-full h-auto bg-[#FAF7F2] border border-[#E0DAD0]"
        role="img"
        aria-label="Zona di compensazione ottica tra il 3% e il 5% sopra il centro geometrico"
      >
        <g transform="translate(115, 16)">
          <rect x="0" y="0" width="190" height="196" fill="#FFFFFF" stroke="#333333" strokeWidth="1.2" />
          {/* Diagonali costruttive */}
          <line x1="0" y1="0" x2="190" y2="196" stroke="#E0DAD0" strokeWidth="0.9" />
          <line x1="190" y1="0" x2="0" y2="196" stroke="#E0DAD0" strokeWidth="0.9" />
          {/* Zona ottica in sovrastampa giallo ocra + ciano */}
          <rect x="24" y="76" width="142" height="22" fill="#F2B23E" opacity="0.45" className="blend-overprint" />
          <rect x="65" y="70" width="60" height="36" fill="#1796D4" opacity="0.22" className="blend-overprint" />
          {/* Centro geometrico */}
          <line x1="0" y1="98" x2="190" y2="98" stroke="#666666" strokeDasharray="4 3" strokeWidth="1" />
          <circle cx="95" cy="98" r="3" fill="#666666" />
          <text x="148" y="110" fill="#666666" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            Y 50.0%
          </text>
          {/* Centro ottico */}
          <line x1="0" y1="88" x2="190" y2="88" stroke="#079964" strokeWidth="1.3" />
          <circle cx="95" cy="88" r="4" fill="#079964" />
          <text x="148" y="83" fill="#079964" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
            Y 45–47%
          </text>
          {/* Mirino asse verticale */}
          <line x1="95" y1="12" x2="95" y2="184" stroke="#333333" strokeDasharray="2 3" strokeWidth="0.9" />
        </g>
        <text x="20" y="34" fill="#333333" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          MARGINE SUP.
        </text>
        <text x="20" y="48" fill="#666666" fontSize="9" fontFamily="DM Sans, sans-serif">
          Più leggero
        </text>
        <text x="320" y="176" fill="#333333" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          BASE OTTICA
        </text>
        <text x="320" y="190" fill="#666666" fontSize="9" fontFamily="DM Sans, sans-serif">
          Sostiene il peso
        </text>
      </svg>
    );
  }

  // diagram-asymmetric
  return (
    <svg
      viewBox="0 0 420 230"
      className="w-full h-auto bg-[#FAF7F2] border border-[#E0DAD0]"
      role="img"
      aria-label="Baricentro visivo di una forma triangolare asimmetrica"
    >
      <g transform="translate(36, 20)">
        <rect x="0" y="0" width="160" height="175" fill="#FFFFFF" stroke="#333333" strokeWidth="1.2" />
        {/* Bounding box geometrico */}
        <rect x="40" y="47" width="80" height="80" fill="none" stroke="#1796D4" strokeDasharray="3 2" strokeWidth="1" />
        <polygon points="80,47 120,127 40,127" fill="#F2B23E" className="blend-overprint" />
        {/* Centro del bounding box vs baricentro massa */}
        <circle cx="80" cy="87" r="3" fill="#1796D4" />
        <text x="86" y="84" fill="#1796D4" fontSize="8" fontFamily="JetBrains Mono, monospace">
          Box 50%
        </text>
        <circle cx="80" cy="100" r="3.5" fill="#E32B40" />
        <text x="86" y="104" fill="#E32B40" fontSize="8" fontFamily="JetBrains Mono, monospace">
          Peso reale
        </text>
        <text x="80" y="160" textAnchor="middle" fill="#666666" fontSize="9" fontFamily="JetBrains Mono, monospace">
          MASSA IN BASSO
        </text>
      </g>

      <g transform="translate(224, 20)">
        <rect x="0" y="0" width="160" height="175" fill="#FFFFFF" stroke="#333333" strokeWidth="1.2" />
        <line x1="0" y1="87.5" x2="160" y2="87.5" stroke="#E0DAD0" strokeDasharray="3 3" strokeWidth="1" />
        {/* Triangolo sollevato */}
        <polygon points="80,36 120,116 40,116" fill="#079964" opacity="0.88" className="blend-overprint" />
        <circle cx="80" cy="76" r="3.5" fill="#333333" />
        <line x1="20" y1="76" x2="140" y2="76" stroke="#079964" strokeWidth="1" strokeDasharray="2 2" />
        <text x="80" y="160" textAnchor="middle" fill="#079964" fontSize="9" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          COMPENSAZIONE -5.5%
        </text>
      </g>

      <text x="210" y="216" textAnchor="middle" fill="#666666" fontSize="10" fontFamily="DM Sans, sans-serif">
        Le forme rastremate in alto richiedono un sollevamento ottico maggiore
      </text>
    </svg>
  );
}
