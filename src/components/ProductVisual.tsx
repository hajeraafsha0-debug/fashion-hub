import { useState } from 'react';

interface ProductVisualProps {
  src: string;
  alt: string;
  className?: string;
  label?: string;
}

function AtelierIllustration({ variant, alt }: { variant: string; alt: string }) {
  const isSwatch = variant.startsWith('fabric-swatch-');

  if (isSwatch) {
    const materialName = variant.replace('fabric-swatch-', '').toUpperCase();
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#DCEAF3] flex flex-col items-center justify-center p-6 text-center border border-[#5A3828]/10"
      >
        <svg viewBox="0 0 180 180" className="w-3/4 max-w-[160px] h-auto" aria-hidden="true">
          <rect x="20" y="20" width="90" height="90" fill="#FAF8F4" stroke="#5A3828" strokeWidth="1.5" />
          <rect x="48" y="48" width="90" height="90" fill="#B7D5E8" stroke="#5A3828" strokeWidth="1.5" />
          <rect x="74" y="74" width="86" height="86" fill="#5A3828" />
          <path d="M84 90 H148 M84 104 H148 M84 118 H148 M84 132 H148" stroke="#FAF8F4" strokeWidth="0.8" opacity="0.55" />
          <path d="M98 82 V148 M114 82 V148 M130 82 V148" stroke="#FAF8F4" strokeWidth="0.8" opacity="0.45" />
        </svg>
        <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-[#5A3828] font-medium">
          Atelier Textile Plate · {materialName}
        </p>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="w-full h-full bg-[#FAF8F4] flex flex-col items-center justify-center p-6 text-center border border-[#5A3828]/10"
    >
      <svg viewBox="0 0 220 280" className="w-3/4 max-w-[190px] h-auto" aria-hidden="true">
        <rect x="12" y="12" width="196" height="256" fill="#DCEAF3" fillOpacity="0.45" stroke="#5A3828" strokeWidth="1" />
        <rect x="20" y="20" width="180" height="240" fill="none" stroke="#5A3828" strokeWidth="0.5" strokeDasharray="3 3" />
        {variant.includes('kids') ? (
          <g fill="none" stroke="#5A3828" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M85 64 C95 72, 125 72, 135 64 L152 84 L138 106 L132 100 L146 196 C125 204, 95 204, 74 196 L88 100 L82 106 L68 84 Z" fill="#B7D5E8" fillOpacity="0.55" />
            <path d="M86 118 H134" stroke="#342219" strokeWidth="2" />
            <path d="M110 118 V198" stroke="#5A3828" strokeWidth="0.8" strokeDasharray="2 3" />
          </g>
        ) : variant.includes('mens') ? (
          <g fill="none" stroke="#5A3828" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M86 58 L110 70 L134 58 L158 76 L166 146 L146 150 L142 102 L142 208 H78 L78 102 L74 150 L54 146 L62 76 Z" fill="#B7D5E8" fillOpacity="0.55" />
            <path d="M110 70 V142" stroke="#342219" strokeWidth="1.4" />
            <circle cx="110" cy="86" r="2" fill="#5A3828" />
            <circle cx="110" cy="102" r="2" fill="#5A3828" />
            <circle cx="110" cy="118" r="2" fill="#5A3828" />
          </g>
        ) : variant.includes('casual') ? (
          <g fill="none" stroke="#5A3828" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M86 58 L110 68 L134 58 L156 76 L148 122 L134 118 L134 144 H86 L86 118 L72 122 L64 76 Z" fill="#B7D5E8" fillOpacity="0.65" />
            <path d="M86 148 H134 L144 222 H116 L110 176 L104 222 H76 Z" fill="#FAF8F4" />
            <path d="M110 68 V144" stroke="#5A3828" strokeWidth="1" />
          </g>
        ) : variant.includes('blazer') || variant.includes('western') ? (
          <g fill="none" stroke="#5A3828" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M84 56 L110 72 L136 56 L158 78 L164 168 L142 170 L138 104 L138 186 H82 L82 104 L78 170 L56 168 L62 78 Z" fill="#FAF8F4" />
            <path d="M96 66 L110 124 L124 66" stroke="#342219" strokeWidth="1.5" />
            <path d="M82 186 L76 226 H106 L110 194 L114 226 H144 L138 186" fill="#5A3828" fillOpacity="0.18" />
          </g>
        ) : (
          <g fill="none" stroke="#5A3828" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M90 58 C100 66, 120 66, 130 58 L148 80 L136 108 L132 104 L154 214 C126 222, 94 222, 66 214 L88 104 L84 108 L72 80 Z" fill="#B7D5E8" fillOpacity="0.45" />
            <path d="M92 108 H128" stroke="#5A3828" strokeWidth="1.5" />
            <path d="M110 64 V108 M102 124 L110 216 M118 124 L110 216" stroke="#5A3828" strokeWidth="0.8" opacity="0.65" />
          </g>
        )}
      </svg>
      <p className="mt-3 text-[11px] tracking-[0.18em] uppercase text-[#5A3828] font-medium">
        Afsha Atelier Lookbook Sketch
      </p>
    </div>
  );
}

export function ProductVisual({ src, alt, className = '', label }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (src.startsWith('atelier://')) {
    const variant = src.replace('atelier://', '');
    return (
      <div className={`overflow-hidden ${className}`}>
        <AtelierIllustration variant={variant} alt={alt} />
      </div>
    );
  }

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-[#DCEAF3] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <span className="font-serif text-xl text-[#5A3828]">{label || "Afsha Fashion's Hub"}</span>
        <span className="mt-1 text-xs text-[#342219]/70">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
