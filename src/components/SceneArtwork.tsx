import React from 'react';
import { SceneId } from '../game/aiClient';

interface SceneArtworkProps {
  sceneId: SceneId;
}

export const SceneArtwork: React.FC<SceneArtworkProps> = ({ sceneId }) => {
  if (sceneId === 'sundarban_canal') {
    return (
      <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="সুন্দরবন উপকূলীয় খাল চিত্র">
        <defs>
          <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b3a3a" />
            <stop offset="55%" stopColor="#46736e" />
            <stop offset="100%" stopColor="#e6c489" />
          </linearGradient>
          <linearGradient id="sunWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2e6160" />
            <stop offset="100%" stopColor="#122b2e" />
          </linearGradient>
        </defs>
        <rect width="640" height="215" fill="url(#sunSky)" />
        {/* Soft pale morning sun */}
        <circle cx="495" cy="148" r="56" fill="#fde68a" opacity="0.24" />
        <circle cx="495" cy="148" r="24" fill="#fef3c7" opacity="0.58" />
        {/* Mangrove horizon */}
        <path d="M0 198 Q70 156 155 186 Q240 142 325 182 Q420 152 510 185 Q580 158 640 180 L640 220 L0 220 Z" fill="#173830" />
        {/* Tidal canal */}
        <rect y="205" width="640" height="155" fill="url(#sunWater)" />
        <ellipse cx="495" cy="242" rx="76" ry="8" fill="#fde68a" opacity="0.22" />
        <ellipse cx="495" cy="272" rx="52" ry="6" fill="#fde68a" opacity="0.14" />
        {/* Stilt hut */}
        <rect x="78" y="182" width="12" height="58" fill="#2c2217" />
        <rect x="148" y="182" width="12" height="58" fill="#2c2217" />
        <rect x="64" y="142" width="112" height="50" fill="#463e2e" />
        <polygon points="50,146 120,104 190,146" fill="#5e684b" />
        <rect x="102" y="156" width="22" height="18" fill="#f7c873" opacity="0.72" />
        {/* Golpata mangrove fronds foreground */}
        <path d="M0 360 Q45 250 115 215 Q68 278 48 360 Z" fill="#184737" />
        <path d="M525 360 Q560 250 640 210 L640 360 Z" fill="#174434" />
        {/* Wooden trawler */}
        <path d="M295 252 Q365 288 455 248 L438 264 Q365 296 310 264 Z" fill="#473322" />
        <rect x="348" y="232" width="46" height="22" rx="4" fill="#6b5c43" />
        {/* Rolling coastal mist */}
        <ellipse cx="320" cy="208" rx="350" ry="24" fill="#d9efe8" opacity="0.16" />
        <ellipse cx="220" cy="296" rx="280" ry="18" fill="#cfe9e0" opacity="0.10" />
      </svg>
    );
  }

  if (sceneId === 'golpata_dock') {
    return (
      <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="গোলপাতা ঝাড় ও কাঠের জেটি চিত্র">
        <defs>
          <linearGradient id="gpBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#142d2a" />
            <stop offset="58%" stopColor="#265248" />
            <stop offset="100%" stopColor="#0f2321" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#gpBg)" />
        {/* Diagonal pale gold sunbeams */}
        <polygon points="420,0 560,0 260,360 110,360" fill="#fde68a" opacity="0.08" />
        <polygon points="180,0 280,0 110,360 20,360" fill="#d1fae5" opacity="0.06" />
        {/* Calm canal */}
        <rect y="220" width="640" height="140" fill="#173a3c" />
        {/* Wooden pier */}
        <polygon points="160,260 520,230 538,248 160,295" fill="#5b4632" />
        <rect x="210" y="270" width="10" height="48" fill="#322518" />
        <rect x="345" y="256" width="10" height="48" fill="#322518" />
        <rect x="475" y="244" width="10" height="46" fill="#322518" />
        {/* Lantern on pier */}
        <circle cx="480" cy="212" r="46" fill="#fde68a" opacity="0.22" />
        <line x1="480" y1="242" x2="480" y2="205" stroke="#2c2116" strokeWidth="4" />
        <rect x="474" y="206" width="12" height="16" rx="3" fill="#ffe5a3" />
        {/* Foreground fan-shaped golpata leaves */}
        <path d="M0 360 Q70 210 190 120 Q115 240 120 360 Z" fill="#164233" />
        <path d="M0 360 Q45 255 135 178 Q88 262 72 360 Z" fill="#23614a" />
        <path d="M640 360 Q560 220 490 160 Q545 245 555 360 Z" fill="#164233" />
        {/* Morning fog band */}
        <ellipse cx="320" cy="228" rx="340" ry="20" fill="#e2f2ec" opacity="0.14" />
      </svg>
    );
  }

  if (sceneId === 'sylhet_haor') {
    return (
      <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="সিলেটের হাওর জেটি চিত্র">
        <defs>
          <linearGradient id="haorSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1b2b" />
            <stop offset="65%" stopColor="#20384f" />
            <stop offset="100%" stopColor="#355269" />
          </linearGradient>
          <linearGradient id="haorWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c354c" />
            <stop offset="100%" stopColor="#0c1824" />
          </linearGradient>
        </defs>
        <rect width="640" height="210" fill="url(#haorSky)" />
        {/* Distant misty Sylhet hills */}
        <path d="M0 196 Q120 120 265 168 Q390 112 525 160 Q585 136 640 162 L640 214 L0 214 Z" fill="#182b3a" opacity="0.92" />
        <rect y="205" width="640" height="155" fill="url(#haorWater)" />
        {/* Stone jetty */}
        <polygon points="0,248 310,232 325,254 0,285" fill="#525860" stroke="#2c3138" strokeWidth="2" />
        {/* Hanging amber lantern */}
        <circle cx="298" cy="202" r="56" fill="#fbbf24" opacity="0.24" />
        <line x1="298" y1="236" x2="298" y2="196" stroke="#202428" strokeWidth="4" />
        <rect x="292" y="198" width="12" height="15" rx="2" fill="#ffe194" />
        <ellipse cx="298" cy="274" rx="46" ry="7" fill="#fbbf24" opacity="0.2" />
        {/* Country boat */}
        <path d="M385 256 Q465 292 548 252 L532 268 Q465 302 400 268 Z" fill="#3a332e" />
        {/* Raindrop ripples */}
        <ellipse cx="180" cy="306" rx="28" ry="6" fill="none" stroke="#9ec5e6" opacity="0.3" />
        <ellipse cx="482" cy="312" rx="22" ry="5" fill="none" stroke="#9ec5e6" opacity="0.28" />
        {/* Diagonal rain streaks */}
        <g stroke="#cbd5e1" strokeWidth="1.4" opacity="0.3">
          <line x1="90" y1="20" x2="62" y2="95" />
          <line x1="210" y1="50" x2="180" y2="132" />
          <line x1="340" y1="18" x2="310" y2="108" />
          <line x1="470" y1="44" x2="442" y2="128" />
          <line x1="575" y1="28" x2="544" y2="112" />
          <line x1="150" y1="160" x2="122" y2="245" />
          <line x1="420" y1="150" x2="394" y2="232" />
          <line x1="560" y1="175" x2="532" y2="255" />
        </g>
      </svg>
    );
  }

  if (sceneId === 'tea_estate_path') {
    return (
      <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="চা-বাগানের সবুজ সারি চিত্র">
        <defs>
          <linearGradient id="teaEstateSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#122126" />
            <stop offset="65%" stopColor="#1f3b38" />
            <stop offset="100%" stopColor="#163327" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#teaEstateSky)" />
        {/* Tea bungalow on distant hill */}
        <path d="M0 175 Q220 118 460 154 Q555 166 640 148 L640 360 L0 360 Z" fill="#183d2b" />
        <rect x="415" y="102" width="108" height="44" fill="#3a3330" />
        <polygon points="402,106 469,76 536,106" fill="#4f3e3b" />
        <rect x="434" y="114" width="20" height="16" fill="#fbbf24" opacity="0.82" />
        <rect x="480" y="114" width="20" height="16" fill="#fbbf24" opacity="0.82" />
        <circle cx="469" cy="122" r="46" fill="#fbbf24" opacity="0.16" />
        {/* Curved manicured tea hedge rows */}
        <path d="M0 218 Q190 190 360 228 Q500 258 640 212 L640 252 Q500 296 360 264 Q190 228 0 256 Z" fill="#236342" />
        <path d="M0 266 Q200 242 385 280 Q520 306 640 266 L640 314 Q520 348 385 322 Q200 286 0 310 Z" fill="#1c5035" />
        <path d="M0 322 Q210 298 410 338 Q530 356 640 324 L640 360 L0 360 Z" fill="#2e7d52" />
        {/* Soft rain */}
        <g stroke="#cbd5e1" strokeWidth="1.2" opacity="0.25">
          <line x1="120" y1="25" x2="96" y2="105" />
          <line x1="280" y1="40" x2="255" y2="122" />
          <line x1="450" y1="18" x2="425" y2="96" />
          <line x1="560" y1="70" x2="536" y2="152" />
        </g>
      </svg>
    );
  }

  if (sceneId === 'meghna_ghat') {
    return (
      <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="মেঘনা খেয়াঘাট চিত্র">
        <defs>
          <linearGradient id="ghatSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#142038" />
            <stop offset="52%" stopColor="#2a3552" />
            <stop offset="85%" stopColor="#7a4c3e" />
            <stop offset="100%" stopColor="#c97b42" />
          </linearGradient>
          <linearGradient id="ghatWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#233b52" />
            <stop offset="50%" stopColor="#16293d" />
            <stop offset="100%" stopColor="#0d1826" />
          </linearGradient>
          <radialGradient id="ghatLantern" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd57a" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#f5a623" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f5a623" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="225" fill="url(#ghatSky)" />
        <path d="M0 198 Q160 176 320 192 T640 184 L640 230 L0 230 Z" fill="#1b242c" opacity="0.88" />
        <path d="M0 202 Q45 162 95 190 Q145 148 205 186 Q250 165 290 198 L290 218 L0 218 Z" fill="#121a22" />
        <path d="M460 196 Q510 158 555 182 Q595 150 640 178 L640 218 L460 218 Z" fill="#121a22" />
        <rect y="214" width="640" height="146" fill="url(#ghatWater)" />
        <ellipse cx="445" cy="260" rx="52" ry="8" fill="#f5a623" opacity="0.28" />
        <ellipse cx="445" cy="285" rx="74" ry="7" fill="#f5a623" opacity="0.18" />
        <ellipse cx="445" cy="312" rx="44" ry="5" fill="#fbbf24" opacity="0.12" />
        <path d="M40 265 Q85 260 130 266" stroke="#8fb8cc" strokeWidth="2" opacity="0.25" fill="none" />
        <path d="M180 302 Q235 296 290 304" stroke="#8fb8cc" strokeWidth="2" opacity="0.2" fill="none" />
        <path d="M510 294 Q555 290 600 296" stroke="#8fb8cc" strokeWidth="2" opacity="0.22" fill="none" />
        <polygon points="0,248 290,228 310,246 0,282" fill="#4f3622" />
        <rect x="64" y="255" width="9" height="44" fill="#322013" />
        <rect x="165" y="244" width="9" height="44" fill="#322013" />
        <rect x="262" y="236" width="9" height="40" fill="#322013" />
        <path d="M352 252 Q430 298 522 250 L504 268 Q430 308 368 268 Z" fill="#4d311c" stroke="#22140a" strokeWidth="2" />
        <path d="M396 250 Q435 212 478 250 Z" fill="#7d613c" stroke="#3c2d19" strokeWidth="2" />
        <circle cx="285" cy="205" r="56" fill="url(#ghatLantern)" />
        <line x1="285" y1="234" x2="285" y2="196" stroke="#2a1d13" strokeWidth="4" />
        <rect x="279" y="198" width="12" height="16" rx="3" fill="#ffdf8a" stroke="#452f16" strokeWidth="1.5" />
        <circle cx="115" cy="172" r="3" fill="#fde68a" opacity="0.9" />
        <circle cx="220" cy="150" r="2.2" fill="#fde68a" opacity="0.75" />
        <circle cx="535" cy="168" r="2.8" fill="#fef08a" opacity="0.85" />
        <circle cx="385" cy="186" r="2" fill="#fef08a" opacity="0.7" />
        <ellipse cx="320" cy="222" rx="340" ry="18" fill="#cbd5e1" opacity="0.09" />
      </svg>
    );
  }

  if (sceneId === 'bamboo_grove') {
    return (
      <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="বাঁশঝাড়ের ছায়াপথ চিত্র">
        <defs>
          <linearGradient id="bambooBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1f1d" />
            <stop offset="55%" stopColor="#1b3329" />
            <stop offset="100%" stopColor="#0e1a16" />
          </linearGradient>
          <radialGradient id="bambooGlow" cx="52%" cy="46%" r="48%">
            <stop offset="0%" stopColor="#f5a623" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#7a5e32" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0e1a16" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#bambooBg)" />
        <circle cx="332" cy="168" r="195" fill="url(#bambooGlow)" />
        <path d="M235 360 Q285 270 326 218 Q350 185 335 150 L355 150 Q380 188 372 228 Q355 280 430 360 Z" fill="#523f2c" opacity="0.82" />
        <path d="M55 360 Q95 190 215 0" stroke="#244d31" strokeWidth="14" fill="none" />
        <path d="M110 360 Q140 205 265 0" stroke="#2e613c" strokeWidth="10" fill="none" />
        <path d="M168 360 Q192 215 285 45" stroke="#1e4028" strokeWidth="8" fill="none" />
        <path d="M590 360 Q545 195 420 0" stroke="#244d31" strokeWidth="14" fill="none" />
        <path d="M528 360 Q495 208 380 0" stroke="#2d5f3b" strokeWidth="10" fill="none" />
        <path d="M474 360 Q448 218 355 48" stroke="#1e4028" strokeWidth="8" fill="none" />
        <circle cx="344" cy="182" r="24" fill="#fbbf24" opacity="0.28" />
        <circle cx="344" cy="182" r="5" fill="#fef08a" />
        <ellipse cx="320" cy="285" rx="310" ry="26" fill="#cbd5e1" opacity="0.08" />
        <circle cx="215" cy="198" r="3.2" fill="#fef08a" />
        <circle cx="422" cy="166" r="2.8" fill="#fde68a" />
        <circle cx="272" cy="245" r="2.5" fill="#fef08a" opacity="0.85" />
        <circle cx="468" cy="238" r="3" fill="#fde68a" opacity="0.8" />
        <circle cx="152" cy="148" r="2.2" fill="#fef08a" opacity="0.7" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="চায়ের দোকানের গলি চিত্র">
      <defs>
        <linearGradient id="teaSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#131c2e" />
          <stop offset="65%" stopColor="#262e42" />
          <stop offset="100%" stopColor="#45332d" />
        </linearGradient>
        <radialGradient id="teaLantern" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd77a" stopOpacity="0.9" />
          <stop offset="40%" stopColor="#f5a623" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#f5a623" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="url(#teaSky)" />
      <polygon points="0,285 640,268 640,360 0,360" fill="#463626" />
      <polygon points="415,155 640,120 640,280 415,270" fill="#0d141d" opacity="0.78" />
      <polygon points="75,135 430,118 465,162 45,172" fill="#415249" stroke="#1d2621" strokeWidth="3" />
      <rect x="85" y="168" width="330" height="106" fill="#2c241e" />
      <rect x="115" y="184" width="248" height="58" fill="#6b4420" />
      <rect x="115" y="232" width="248" height="14" fill="#422a16" />
      <rect x="128" y="268" width="165" height="16" rx="3" fill="#5b3e24" />
      <rect x="144" y="284" width="10" height="26" fill="#382516" />
      <rect x="268" y="284" width="10" height="26" fill="#382516" />
      <circle cx="242" cy="192" r="108" fill="url(#teaLantern)" />
      <line x1="242" y1="164" x2="242" y2="180" stroke="#1f1610" strokeWidth="2.5" />
      <rect x="235" y="180" width="14" height="18" rx="3" fill="#ffe194" stroke="#452f16" strokeWidth="1.5" />
      <path d="M168 228 Q160 206 172 190 Q182 178 172 166" stroke="#f4efe6" strokeWidth="4" opacity="0.28" fill="none" strokeLinecap="round" />
      <path d="M182 228 Q190 212 180 198" stroke="#f4efe6" strokeWidth="3" opacity="0.2" fill="none" strokeLinecap="round" />
      <rect x="512" y="256" width="16" height="12" transform="rotate(-14 512 256)" fill="#fde68a" opacity="0.82" />
      <circle cx="520" cy="260" r="18" fill="#fbbf24" opacity="0.22" />
      <circle cx="480" cy="195" r="2.6" fill="#fde68a" opacity="0.85" />
      <circle cx="568" cy="175" r="2.2" fill="#fef08a" opacity="0.7" />
    </svg>
  );
};
