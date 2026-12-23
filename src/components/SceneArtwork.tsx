import React from 'react';
import { SceneId } from '../game/aiClient';

interface SceneArtworkProps {
  sceneId: SceneId;
}

export const SceneArtwork: React.FC<SceneArtworkProps> = ({ sceneId }) => {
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
        {/* Soft dusk mist bank */}
        <path d="M0 198 Q160 176 320 192 T640 184 L640 230 L0 230 Z" fill="#1b242c" opacity="0.88" />
        {/* Distant tree line silhouettes */}
        <path d="M0 202 Q45 162 95 190 Q145 148 205 186 Q250 165 290 198 L290 218 L0 218 Z" fill="#121a22" />
        <path d="M460 196 Q510 158 555 182 Q595 150 640 178 L640 218 L460 218 Z" fill="#121a22" />
        {/* Meghna water */}
        <rect y="214" width="640" height="146" fill="url(#ghatWater)" />
        {/* Lantern reflection streaks on river */}
        <ellipse cx="445" cy="260" rx="52" ry="8" fill="#f5a623" opacity="0.28" />
        <ellipse cx="445" cy="285" rx="74" ry="7" fill="#f5a623" opacity="0.18" />
        <ellipse cx="445" cy="312" rx="44" ry="5" fill="#fbbf24" opacity="0.12" />
        {/* Ripples */}
        <path d="M40 265 Q85 260 130 266" stroke="#8fb8cc" strokeWidth="2" opacity="0.25" fill="none" />
        <path d="M180 302 Q235 296 290 304" stroke="#8fb8cc" strokeWidth="2" opacity="0.2" fill="none" />
        <path d="M510 294 Q555 290 600 296" stroke="#8fb8cc" strokeWidth="2" opacity="0.22" fill="none" />
        {/* Wooden pier */}
        <polygon points="0,248 290,228 310,246 0,282" fill="#4f3622" />
        <rect x="64" y="255" width="9" height="44" fill="#322013" />
        <rect x="165" y="244" width="9" height="44" fill="#322013" />
        <rect x="262" y="236" width="9" height="40" fill="#322013" />
        {/* Moored wooden boat (নৌকা) */}
        <path d="M352 252 Q430 298 522 250 L504 268 Q430 308 368 268 Z" fill="#4d311c" stroke="#22140a" strokeWidth="2" />
        <path d="M396 250 Q435 212 478 250 Z" fill="#7d613c" stroke="#3c2d19" strokeWidth="2" />
        {/* Glowing hurricane lantern */}
        <circle cx="285" cy="205" r="56" fill="url(#ghatLantern)" />
        <line x1="285" y1="234" x2="285" y2="196" stroke="#2a1d13" strokeWidth="4" />
        <rect x="279" y="198" width="12" height="16" rx="3" fill="#ffdf8a" stroke="#452f16" strokeWidth="1.5" />
        {/* Fireflies */}
        <circle cx="115" cy="172" r="3" fill="#fde68a" opacity="0.9" />
        <circle cx="220" cy="150" r="2.2" fill="#fde68a" opacity="0.75" />
        <circle cx="535" cy="168" r="2.8" fill="#fef08a" opacity="0.85" />
        <circle cx="385" cy="186" r="2" fill="#fef08a" opacity="0.7" />
        {/* Gentle mist band */}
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
        {/* Winding dirt footpath */}
        <path d="M235 360 Q285 270 326 218 Q350 185 335 150 L355 150 Q380 188 372 228 Q355 280 430 360 Z" fill="#523f2c" opacity="0.82" />
        {/* Tall arched bamboo stalks */}
        <path d="M55 360 Q95 190 215 0" stroke="#244d31" strokeWidth="14" fill="none" />
        <path d="M110 360 Q140 205 265 0" stroke="#2e613c" strokeWidth="10" fill="none" />
        <path d="M168 360 Q192 215 285 45" stroke="#1e4028" strokeWidth="8" fill="none" />
        <path d="M590 360 Q545 195 420 0" stroke="#244d31" strokeWidth="14" fill="none" />
        <path d="M528 360 Q495 208 380 0" stroke="#2d5f3b" strokeWidth="10" fill="none" />
        <path d="M474 360 Q448 218 355 48" stroke="#1e4028" strokeWidth="8" fill="none" />
        {/* Distant hut lantern */}
        <circle cx="344" cy="182" r="24" fill="#fbbf24" opacity="0.28" />
        <circle cx="344" cy="182" r="5" fill="#fef08a" />
        {/* Mist & fireflies */}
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
      {/* Dirt lane */}
      <polygon points="0,285 640,268 640,360 0,360" fill="#463626" />
      {/* Side shadowed alley */}
      <polygon points="415,155 640,120 640,280 415,270" fill="#0d141d" opacity="0.78" />
      {/* Tea stall tin roof & warm walls */}
      <polygon points="75,135 430,118 465,162 45,172" fill="#415249" stroke="#1d2621" strokeWidth="3" />
      <rect x="85" y="168" width="330" height="106" fill="#2c241e" />
      {/* Warm lit interior counter */}
      <rect x="115" y="184" width="248" height="58" fill="#6b4420" />
      <rect x="115" y="232" width="248" height="14" fill="#422a16" />
      {/* Wooden bench */}
      <rect x="128" y="268" width="165" height="16" rx="3" fill="#5b3e24" />
      <rect x="144" y="284" width="10" height="26" fill="#382516" />
      <rect x="268" y="284" width="10" height="26" fill="#382516" />
      {/* Hanging hurricane lantern glow */}
      <circle cx="242" cy="192" r="108" fill="url(#teaLantern)" />
      <line x1="242" y1="164" x2="242" y2="180" stroke="#1f1610" strokeWidth="2.5" />
      <rect x="235" y="180" width="14" height="18" rx="3" fill="#ffe194" stroke="#452f16" strokeWidth="1.5" />
      {/* Kettle steam wisps */}
      <path d="M168 228 Q160 206 172 190 Q182 178 172 166" stroke="#f4efe6" strokeWidth="4" opacity="0.28" fill="none" strokeLinecap="round" />
      <path d="M182 228 Q190 212 180 198" stroke="#f4efe6" strokeWidth="3" opacity="0.2" fill="none" strokeLinecap="round" />
      {/* Subtle clue paper glint in the shadowed alley */}
      <rect x="512" y="256" width="16" height="12" transform="rotate(-14 512 256)" fill="#fde68a" opacity="0.82" />
      <circle cx="520" cy="260" r="18" fill="#fbbf24" opacity="0.22" />
      {/* Dusk fireflies */}
      <circle cx="480" cy="195" r="2.6" fill="#fde68a" opacity="0.85" />
      <circle cx="568" cy="175" r="2.2" fill="#fef08a" opacity="0.7" />
    </svg>
  );
};
