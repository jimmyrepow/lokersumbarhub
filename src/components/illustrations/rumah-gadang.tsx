import { cn } from "@/lib/utils";

export function RumahGadangIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 620 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Ilustrasi Rumah Gadang dan peluang karier di Sumatera Barat"
    >
      <defs>
        <linearGradient id="bgGlow" x1="80" y1="20" x2="560" y2="420" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EAF3FC" />
          <stop offset="1" stopColor="#F5F7FA" />
        </linearGradient>
        <linearGradient id="roofGrad" x1="130" y1="70" x2="470" y2="230" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1255A0" />
          <stop offset="1" stopColor="#102D5C" />
        </linearGradient>
        <linearGradient id="orangeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#F69A0B" />
          <stop offset="1" stopColor="#FBBF24" />
        </linearGradient>
        <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#102D5C" floodOpacity="0.10" />
        </filter>
      </defs>

      <rect x="20" y="12" width="580" height="436" rx="32" fill="url(#bgGlow)" />
      <circle cx="510" cy="90" r="58" fill="#B7D9F5" opacity="0.45" />
      <circle cx="96" cy="360" r="74" fill="#B7D9F5" opacity="0.35" />
      <circle cx="540" cy="350" r="12" fill="#F69A0B" opacity="0.55" />
      <circle cx="78" cy="96" r="8" fill="#1255A0" opacity="0.25" />

      <g opacity="0.35" stroke="#1255A0" strokeWidth="1.4">
        <path d="M44 148h10M49 143v10M562 212h10M567 207v10M470 62h8M474 58v8" strokeLinecap="round" />
      </g>

      <ellipse cx="310" cy="382" rx="220" ry="24" fill="#D9E7F6" />

      <g filter="url(#cardShadow)">
        <rect x="112" y="218" width="396" height="160" rx="14" fill="#FFFFFF" />
        <rect x="112" y="218" width="396" height="160" rx="14" stroke="#E5EAF1" strokeWidth="1.5" />
      </g>

      <rect x="140" y="244" width="66" height="106" rx="6" fill="#F5F9FF" stroke="#B7D9F5" strokeWidth="1.5" />
      <rect x="140" y="244" width="66" height="28" rx="6" fill="#B7D9F5" />
      <rect x="232" y="244" width="66" height="106" rx="6" fill="#F5F9FF" stroke="#B7D9F5" strokeWidth="1.5" />
      <rect x="232" y="244" width="66" height="28" rx="6" fill="#B7D9F5" />
      <rect x="324" y="244" width="66" height="106" rx="6" fill="#F5F9FF" stroke="#B7D9F5" strokeWidth="1.5" />
      <rect x="324" y="244" width="66" height="28" rx="6" fill="#B7D9F5" />
      <rect x="416" y="244" width="64" height="106" rx="6" fill="#F5F9FF" stroke="#B7D9F5" strokeWidth="1.5" />
      <rect x="416" y="244" width="64" height="28" rx="6" fill="#B7D9F5" />

      <g>
        <path
          d="M84 226C122 214 152 188 180 150C202 120 222 96 240 96C258 96 278 120 300 150C328 188 358 214 396 226L374 244C344 234 318 218 296 198V232H184V198C162 218 136 234 106 244L84 226Z"
          fill="url(#roofGrad)"
        />
        <path
          d="M240 96C252 96 266 110 282 130C264 122 252 118 240 118C228 118 216 122 198 130C214 110 228 96 240 96Z"
          fill="#B7D9F5"
          opacity="0.85"
        />
        <path d="M240 76C247 76 252 85 257 96H223C228 85 233 76 240 76Z" fill="#F69A0B" />
        <path d="M184 232H296V356H184V232Z" fill="#FFFFFF" stroke="#E5EAF1" strokeWidth="1.5" />
        <path d="M184 232H296V252H184V232Z" fill="#F69A0B" />
        <rect x="202" y="272" width="34" height="46" rx="4" fill="#EAF3FC" stroke="#1255A0" strokeWidth="2" />
        <path d="M219 272V318M202 295H236" stroke="#1255A0" strokeWidth="2" />
        <rect x="244" y="272" width="34" height="46" rx="4" fill="#EAF3FC" stroke="#1255A0" strokeWidth="2" />
        <path d="M261 272V318M244 295H278" stroke="#1255A0" strokeWidth="2" />
        <rect x="204" y="330" width="72" height="26" rx="4" fill="#102D5C" />
        <path d="M214 343h52" stroke="#B7D9F5" strokeWidth="2" strokeLinecap="round" />
        <path d="M168 356H312" stroke="#102D5C" strokeWidth="6" strokeLinecap="round" />
        <path d="M146 244C170 236 192 222 210 204" stroke="#F69A0B" strokeWidth="4" strokeLinecap="round" />
        <path d="M334 244C310 236 288 222 270 204" stroke="#F69A0B" strokeWidth="4" strokeLinecap="round" />
      </g>

      <g filter="url(#cardShadow)">
        <rect x="38" y="126" width="158" height="76" rx="14" fill="#FFFFFF" />
        <rect x="52" y="140" width="36" height="36" rx="10" fill="#EAF3FC" />
        <path d="M62 154h16v14H62z" stroke="#1255A0" strokeWidth="2" strokeLinejoin="round" />
        <path d="M66 150h8l4 4H62l4-4Z" fill="#1255A0" />
        <rect x="98" y="144" width="82" height="8" rx="4" fill="#102D5C" />
        <rect x="98" y="158" width="60" height="6" rx="3" fill="#CBD5E1" />
        <rect x="52" y="182" width="56" height="10" rx="5" fill="#FEF3C7" />
        <rect x="114" y="182" width="66" height="10" rx="5" fill="#EAF3FC" />
      </g>

      <g filter="url(#cardShadow)">
        <rect x="424" y="92" width="164" height="84" rx="14" fill="#FFFFFF" />
        <circle cx="450" cy="118" r="13" fill="url(#orangeGrad)" />
        <path d="M445 118l4 4 7-8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="472" y="109" width="96" height="8" rx="4" fill="#102D5C" />
        <rect x="472" y="123" width="72" height="6" rx="3" fill="#CBD5E1" />
        <rect x="440" y="146" width="132" height="16" rx="8" fill="#EAF3FC" />
        <rect x="440" y="146" width="82" height="16" rx="8" fill="#1255A0" />
      </g>

      <g filter="url(#cardShadow)">
        <rect x="438" y="318" width="150" height="62" rx="14" fill="#FFFFFF" />
        <rect x="452" y="332" width="34" height="34" rx="10" fill="#1255A0" />
        <path d="M462 342h14v14h-14z" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M466 338h6l4 4h-14l4-4Z" fill="#F69A0B" />
        <rect x="496" y="336" width="76" height="8" rx="4" fill="#102D5C" />
        <rect x="496" y="350" width="54" height="6" rx="3" fill="#CBD5E1" />
      </g>

      <g>
        <circle cx="104" cy="308" r="20" fill="#F69A0B" />
        <path d="M96 305c0-5 3.6-8 8-8s8 3 8 8v5h-16v-5Z" fill="#102D5C" />
        <path d="M88 350c0-14 7-24 16-24s16 10 16 24" fill="#1255A0" />
        <rect x="99" y="326" width="10" height="10" rx="3" fill="#FDE68A" />
      </g>

      <g>
        <circle cx="512" cy="252" r="18" fill="#F5B971" />
        <path d="M504 249c0-4.5 3.6-7.5 8-7.5s8 3 8 7.5v4h-16v-4Z" fill="#102D5C" />
        <path d="M497 290c0-13 6.5-22 15-22s15 9 15 22" fill="#F69A0B" />
      </g>

      <rect x="200" y="386" width="220" height="8" rx="4" fill="#B7D9F5" />
      <rect x="244" y="400" width="132" height="6" rx="3" fill="#D9E7F6" />
    </svg>
  );
}
