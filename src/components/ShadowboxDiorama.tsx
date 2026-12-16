import React from 'react';
import { DioramaMood } from '../game/types';

interface ShadowboxDioramaProps {
  mood?: DioramaMood;
  shake?: boolean;
  dimBackdrop?: boolean;
  children: React.ReactNode;
}

const MOOD_SKY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'linear-gradient(180deg, #436175 0%, #587589 48%, #778b94 100%)',
  DUSK_ELITE: 'linear-gradient(180deg, #3b3f58 0%, #635361 52%, #8d6858 100%)',
  MIDNIGHT_BOSS: 'linear-gradient(180deg, #252b3b 0%, #393b4f 55%, #5b4348 100%)',
  WARM_SHOP: 'linear-gradient(180deg, #566e7d 0%, #7c8480 50%, #aa9272 100%)',
};

const MOOD_OVERLAY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'rgba(20, 14, 10, 0)',
  DUSK_ELITE: 'rgba(65, 32, 22, 0.14)',
  MIDNIGHT_BOSS: 'rgba(18, 16, 28, 0.24)',
  WARM_SHOP: 'rgba(148, 98, 40, 0.1)',
};

export const ShadowboxDiorama: React.FC<ShadowboxDioramaProps> = ({
  mood = 'DAY_ALLEY',
  shake = false,
  dimBackdrop = false,
  children,
}) => {
  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#1e1510] p-1.5 sm:p-3.5 md:p-5 flex items-center justify-center">
      {/* Outer Wooden Shadowbox Frame */}
      <div
        className={`wood-frame-outer relative h-full w-full max-w-[1600px] p-1.5 sm:p-4 md:p-[18px] rounded-[6px] ${
          shake ? 'animate-diorama-shake' : ''
        }`}
      >
        {/* Subtle mitered corner seams for wooden frame */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
          aria-hidden="true"
        >
          <line x1="0" y1="0" x2="22" y2="22" stroke="#26150c" strokeWidth="2" />
          <line x1="100%" y1="0" x2="calc(100% - 22px)" y2="22" stroke="#26150c" strokeWidth="2" />
          <line x1="0" y1="100%" x2="22" y2="calc(100% - 22px)" stroke="#26150c" strokeWidth="2" />
          <line
            x1="100%"
            y1="100%"
            x2="calc(100% - 22px)"
            y2="calc(100% - 22px)"
            stroke="#26150c"
            strokeWidth="2"
          />
        </svg>

        {/* Inner Shadowbox Stage */}
        <div
          className="relative h-full w-full overflow-hidden rounded-[2px]"
          style={{ background: MOOD_SKY[mood] }}
        >
          {/* Paper-Crafted City-Street Diorama SVG Scene */}
          <svg
            viewBox="0 0 1440 810"
            preserveAspectRatio="xMidYMax slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              {/* Soft cardstock drop shadows for layered diorama depth */}
              <filter id="paperLayerShadow" x="-8%" y="-8%" width="118%" height="122%">
                <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#18110c" floodOpacity="0.45" />
              </filter>
              <filter id="deepLayerShadow" x="-12%" y="-10%" width="124%" height="128%">
                <feDropShadow dx="4" dy="8" stdDeviation="8" floodColor="#140e0a" floodOpacity="0.52" />
              </filter>
              <radialGradient id="lampHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffe79e" stopOpacity="0.92" />
                <stop offset="35%" stopColor="#f5be5c" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#f5be5c" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="lampPool" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f6c96c" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#f6c96c" stopOpacity="0" />
              </radialGradient>
              <pattern id="brickPattern" width="32" height="16" patternUnits="userSpaceOnUse">
                <rect width="32" height="16" fill="none" />
                <path
                  d="M0 8 H32 M16 0 V8 M0 8 V16 M32 8 V16"
                  stroke="#6f3626"
                  strokeWidth="1"
                  strokeOpacity="0.35"
                />
              </pattern>
              <pattern id="cardboardLines" width="8" height="8" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#221710" strokeWidth="0.6" strokeOpacity="0.06" />
              </pattern>
            </defs>

            {/* Layer 1: Subtle Cut-Paper Sky Clouds / Paper Ridge */}
            <path
              d="M0 205 Q180 175 340 200 T710 188 T1080 198 T1440 182 L1440 500 L0 500 Z"
              fill="#6a818f"
              opacity="0.35"
            />
            {/* Warm distant sun/moon cutout disc */}
            <circle
              cx={mood === 'MIDNIGHT_BOSS' ? 1110 : 980}
              cy={mood === 'MIDNIGHT_BOSS' ? 130 : 145}
              r={mood === 'MIDNIGHT_BOSS' ? 42 : 48}
              fill={mood === 'MIDNIGHT_BOSS' ? '#e7dcc2' : '#f0d8a3'}
              opacity={mood === 'MIDNIGHT_BOSS' ? 0.8 : 0.45}
              filter="url(#paperLayerShadow)"
            />

            {/* Layer 2: Distant Cardboard Skyline Silhouettes */}
            <g filter="url(#paperLayerShadow)">
              {/* Left towers */}
              <rect x="65" y="195" width="90" height="310" fill="#6f7c86" />
              <rect x="148" y="235" width="70" height="270" fill="#8d8274" />
              <polygon points="480,150 510,150 510,118 525,118 525,150 555,150 555,480 480,480" fill="#7d8c94" />
              <rect x="492" y="164" width="6" height="190" fill="#a2afb5" opacity="0.45" />
              <rect x="514" y="164" width="6" height="190" fill="#a2afb5" opacity="0.45" />
              <rect x="536" y="164" width="6" height="190" fill="#a2afb5" opacity="0.45" />
              {/* Center towers */}
              <rect x="615" y="215" width="84" height="295" fill="#9a8b7a" />
              <rect x="625" y="195" width="64" height="22" fill="#9a8b7a" />
              <rect x="745" y="170" width="96" height="340" fill="#7f7162" />
              <rect x="760" y="142" width="66" height="30" fill="#8d7e6e" />
              <rect x="789" y="102" width="8" height="44" fill="#6c5f52" />
              {/* Right tower */}
              <rect x="920" y="195" width="110" height="320" fill="#687680" />
              <rect x="1125" y="210" width="92" height="300" fill="#7a7268" />
              <rect x="1280" y="185" width="120" height="330" fill="#65737d" />
              {/* Subtle corrugated lines */}
              <rect x="0" y="100" width="1440" height="400" fill="url(#cardboardLines)" />
            </g>

            {/* Layer 3: Midground Alley Buildings */}
            {/* Back Alley Perspective Buildings */}
            <g filter="url(#paperLayerShadow)">
              {/* Left alley wall */}
              <rect x="565" y="395" width="115" height="210" fill="#6a757a" />
              <rect x="582" y="422" width="22" height="28" fill="#3f474a" />
              <rect x="620" y="422" width="22" height="28" fill="#f0c878" opacity="0.72" />
              <rect x="582" y="472" width="22" height="28" fill="#f0c878" opacity="0.58" />
              <rect x="620" y="472" width="22" height="28" fill="#3f474a" />

              {/* Right alley wall */}
              <rect x="772" y="405" width="108" height="200" fill="#8a6c56" />
              <rect x="788" y="430" width="20" height="28" fill="#46372d" />
              <rect x="826" y="430" width="20" height="28" fill="#efc26f" opacity="0.68" />
              <rect x="788" y="482" width="20" height="28" fill="#46372d" />
              <rect x="826" y="482" width="20" height="28" fill="#46372d" />
            </g>

            {/* Ochre Corner Shop (left-center) */}
            <g filter="url(#deepLayerShadow)">
              <rect x="315" y="328" width="258" height="295" fill="#bf8d48" />
              <rect x="315" y="328" width="258" height="295" fill="url(#cardboardLines)" />
              {/* Roof cornice */}
              <rect x="307" y="315" width="274" height="20" fill="#d4aa6a" />
              <rect x="307" y="333" width="274" height="7" fill="#7c5626" />
              {/* Upper windows */}
              {[342, 412, 488].map((wx, idx) => (
                <g key={`ochre-win-${idx}`}>
                  <rect x={wx} y="362" width="48" height="62" fill="#e6cfa4" />
                  <rect x={wx + 5} y="367" width="38" height="52" fill={idx === 1 ? '#f2c86b' : '#4a433d'} />
                  <line x1={wx + 24} y1="367" x2={wx + 24} y2="419" stroke="#36281c" strokeWidth="3" />
                  <line x1={wx + 5} y1="393" x2={wx + 43} y2="393" stroke="#36281c" strokeWidth="3" />
                  <rect x={wx - 4} y="422" width="56" height="8" fill="#8b6230" />
                </g>
              ))}
              {/* Striped papercraft awning */}
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                <polygon
                  key={`awn-${i}`}
                  points={`${320 + i * 24},456 ${344 + i * 24},456 ${339 + i * 24},498 ${312 + i * 24},498`}
                  fill={i % 2 === 0 ? '#a84735' : '#eadbc2'}
                />
              ))}
              <rect x="312" y="496" width="248" height="6" fill="#6b2e22" opacity="0.45" />
              {/* Shop storefront window */}
              <rect x="338" y="514" width="110" height="72" fill="#5e4326" />
              <rect x="345" y="520" width="96" height="60" fill="#e8ba62" opacity="0.72" />
              <line x1="393" y1="520" x2="393" y2="580" stroke="#5e4326" strokeWidth="4" />
              {/* Shop door */}
              <rect x="468" y="510" width="56" height="106" fill="#6e4a2b" />
              <rect x="476" y="520" width="40" height="44" fill="#d9b26a" opacity="0.6" />
              <circle cx="514" cy="568" r="3.5" fill="#e3be76" />
            </g>

            {/* Left Terracotta Brick Brownstone */}
            <g filter="url(#deepLayerShadow)">
              <rect x="42" y="218" width="290" height="412" fill="#a2543e" />
              <rect x="42" y="218" width="290" height="412" fill="url(#brickPattern)" />
              {/* Cornice */}
              <rect x="30" y="198" width="314" height="22" fill="#c7b59a" />
              <rect x="34" y="220" width="306" height="12" fill="#7c3a29" />
              {/* Windows - 2 floors */}
              {[256, 368].map((wy, r) =>
                [76, 160, 244].map((wx, c) => (
                  <g key={`left-brick-${r}-${c}`}>
                    <rect x={wx - 6} y={wy - 8} width="62" height="12" fill="#d7c9b2" />
                    <rect x={wx} y={wy} width="50" height="72" fill="#d1c2aa" />
                    <rect x={wx + 5} y={wy + 5} width="40" height="62" fill={r === 1 && c === 2 ? '#e9ba62' : '#404542'} />
                    <line x1={wx + 25} y1={wy + 5} x2={wx + 25} y2={wy + 67} stroke="#2a2420" strokeWidth="3" />
                    <line x1={wx + 5} y1={wy + 36} x2={wx + 45} y2={wy + 36} stroke="#2a2420" strokeWidth="3" />
                    <rect x={wx - 5} y={wy + 70} width="60" height="8" fill="#857867" />
                  </g>
                ))
              )}
              {/* Stoop and front door */}
              <rect x="148" y="486" width="76" height="128" fill="#6b442c" />
              <rect x="158" y="498" width="56" height="46" fill="#e2b45d" opacity="0.55" />
              <polygon points="130,598 242,598 256,632 118,632" fill="#9c9487" />
              <rect x="132" y="592" width="108" height="9" fill="#b8b0a3" />
              {/* Cardboard trash bin & crate */}
              <rect x="64" y="566" width="38" height="58" rx="2" fill="#696c6e" />
              <rect x="60" y="560" width="46" height="9" fill="#525557" />
              <rect x="108" y="582" width="26" height="42" fill="#b88d5b" />
            </g>

            {/* Muted Forest Green Apartment Building (right-center) */}
            <g filter="url(#deepLayerShadow)">
              <rect x="868" y="205" width="265" height="418" fill="#4b6c52" />
              <rect x="868" y="205" width="265" height="418" fill="url(#cardboardLines)" />
              {/* Stepped paper cornice */}
              <rect x="856" y="186" width="289" height="22" fill="#c9ba9e" />
              <rect x="862" y="208" width="277" height="11" fill="#324a37" />
              {/* Windows */}
              {[246, 358].map((wy, r) =>
                [904, 986, 1068].map((wx, c) => (
                  <g key={`green-win-${r}-${c}`}>
                    <rect x={wx - 6} y={wy - 8} width="54" height="10" fill="#c9bd9e" />
                    <rect x={wx} y={wy} width="42" height="68" fill="#dfd4bc" />
                    <rect x={wx + 4} y={wy + 4} width="34" height="60" fill={r === 0 && c === 0 ? '#edc46d' : '#3a423d'} />
                    <line x1={wx + 21} y1={wy + 4} x2={wx + 21} y2={wy + 64} stroke="#282f2b" strokeWidth="3" />
                    <line x1={wx + 4} y1={wy + 34} x2={wx + 38} y2={wy + 34} stroke="#282f2b" strokeWidth="3" />
                    <rect x={wx - 4} y={wy + 66} width="50" height="7" fill="#9e937d" />
                  </g>
                ))
              )}
              {/* Storefront door */}
              <rect x="920" y="502" width="60" height="116" fill="#5e3e29" />
              <rect x="1008" y="506" width="90" height="74" fill="#35483a" />
              <rect x="1014" y="512" width="78" height="62" fill="#eec46e" opacity="0.58" />
            </g>

            {/* Right Terracotta Brownstone */}
            <g filter="url(#deepLayerShadow)">
              <rect x="1115" y="232" width="286" height="398" fill="#a85b44" />
              <rect x="1115" y="232" width="286" height="398" fill="url(#brickPattern)" />
              <rect x="1105" y="212" width="308" height="22" fill="#cfbfa5" />
              <rect x="1110" y="234" width="298" height="11" fill="#7c3e2d" />
              {[268, 376].map((wy, r) =>
                [1146, 1230, 1314].map((wx, c) => (
                  <g key={`right-brick-${r}-${c}`}>
                    <rect x={wx - 6} y={wy - 8} width="58" height="10" fill="#d7c9b2" />
                    <rect x={wx} y={wy} width="46" height="68" fill="#cfc1aa" />
                    <rect x={wx + 4} y={wy + 4} width="38" height="60" fill={r === 1 && c === 1 ? '#ecc26b' : '#3d403f'} />
                    <line x1={wx + 23} y1={wy + 4} x2={wx + 23} y2={wy + 64} stroke="#2a2420" strokeWidth="3" />
                    <line x1={wx + 4} y1={wy + 34} x2={wx + 42} y2={wy + 34} stroke="#2a2420" strokeWidth="3" />
                    <rect x={wx - 4} y={wy + 66} width="54" height="7" fill="#827564" />
                  </g>
                ))
              )}
              <rect x="1220" y="492" width="68" height="122" fill="#633f28" />
              <polygon points="1202,598 1304,598 1316,632 1190,632" fill="#9c9487" />
              <rect x="1202" y="592" width="102" height="8" fill="#bbb3a6" />
            </g>

            {/* Layer 4: Sidewalks, Crosswalk & Perspective Road */}
            <g>
              {/* Back alley floor */}
              <polygon points="560,602 885,602 995,698 445,698" fill="#595d60" />
              {/* Alley crosswalk stripes */}
              {[0, 1, 2, 3, 4].map((i) => (
                <polygon
                  key={`cw-${i}`}
                  points={`${602 + i * 54},610 ${634 + i * 54},610 ${638 + i * 62},634 ${596 + i * 62},634`}
                  fill="#ded7c5"
                  opacity="0.72"
                />
              ))}
              {/* Slate grey raised sidewalks */}
              <rect x="0" y="616" width="560" height="76" fill="#adaa9f" filter="url(#paperLayerShadow)" />
              <rect x="880" y="616" width="560" height="76" fill="#adaa9f" filter="url(#paperLayerShadow)" />
              {/* Sidewalk seam lines */}
              {[120, 250, 390, 515, 960, 1100, 1250, 1380].map((sx, idx) => (
                <line
                  key={`seam-${idx}`}
                  x1={sx}
                  y1="616"
                  x2={sx < 720 ? sx - 36 : sx + 36}
                  y2="692"
                  stroke="#7b7870"
                  strokeWidth="2"
                  opacity="0.55"
                />
              ))}
              {/* Curb thickness edge */}
              <rect x="0" y="688" width="1440" height="14" fill="#77746d" />
              {/* Foreground asphalt street */}
              <rect x="0" y="702" width="1440" height="110" fill="#4b4d4f" />
              <line x1="0" y1="712" x2="1440" y2="712" stroke="#36383a" strokeWidth="3" opacity="0.7" />
              {/* Storm drain grate on left curb */}
              <g>
                <rect x="128" y="688" width="84" height="22" fill="#2e3032" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <rect key={`gr-${i}`} x={136 + i * 12} y="692" width="6" height="14" fill="#636668" />
                ))}
              </g>
              {/* Subtle asphalt dashed center stripe */}
              {[160, 380, 620, 860, 1100, 1320].map((dx, i) => (
                <rect key={`dash-${i}`} x={dx} y="754" width="66" height="6" rx="1" fill="#c7bc9e" opacity="0.22" />
              ))}
            </g>

            {/* Layer 5: Warm Glowing Streetlamps */}
            {[
              { x: 112, yBase: 642, scale: 1.04 },
              { x: 618, yBase: 604, scale: 0.62 },
              { x: 832, yBase: 604, scale: 0.62 },
              { x: 1328, yBase: 642, scale: 1.04 },
            ].map((lamp, idx) => (
              <g
                key={`lamp-${idx}`}
                transform={`translate(${lamp.x}, ${lamp.yBase}) scale(${lamp.scale})`}
              >
                {/* Ground light pool */}
                <ellipse cx="0" cy="4" rx="74" ry="18" fill="url(#lampPool)" className="animate-lamp-glow" />
                {/* Iron post */}
                <rect x="-8" y="-18" width="16" height="20" fill="#2e2a27" />
                <rect x="-4" y="-215" width="8" height="202" fill="#3a3531" />
                <rect x="-10" y="-218" width="20" height="6" fill="#2b2623" />
                {/* Lantern cage */}
                <polygon points="-14,-256 14,-256 10,-218 -10,-218" fill="#f7cf73" />
                <polygon points="-14,-256 14,-256 10,-218 -10,-218" fill="none" stroke="#2c2622" strokeWidth="3" />
                <line x1="0" y1="-256" x2="0" y2="-218" stroke="#2c2622" strokeWidth="2.5" />
                <polygon points="-18,-256 0,-272 18,-256" fill="#2b2623" />
                {/* Warm glowing halo */}
                <circle cx="0" cy="-236" r="58" fill="url(#lampHalo)" className="animate-lamp-glow" />
              </g>
            ))}
          </svg>

          {/* Subtle warm paper dust motes drifting across the diorama */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {[
              { left: '14%', top: '38%', delay: '0s', size: 4 },
              { left: '28%', top: '62%', delay: '2.4s', size: 3 },
              { left: '49%', top: '44%', delay: '4.1s', size: 4 },
              { left: '68%', top: '32%', delay: '1.2s', size: 3 },
              { left: '84%', top: '56%', delay: '3.5s', size: 4 },
            ].map((m, i) => (
              <span
                key={i}
                className="animate-mote absolute rounded-full bg-[#fae2a5]/70"
                style={{
                  left: m.left,
                  top: m.top,
                  width: m.size,
                  height: m.size,
                  animationDelay: m.delay,
                }}
              />
            ))}
          </div>

          {/* Mood tint & optional screen-dimming scrim for readable overlays (map/select/draft) */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              backgroundColor: dimBackdrop ? 'rgba(22, 16, 12, 0.42)' : MOOD_OVERLAY[mood],
            }}
          />

          {/* Inner box-wall shadow for physical shadowbox depth */}
          <div className="wood-inner-shadow pointer-events-none absolute inset-0 z-20" />

          {/* Active game screen content */}
          <div className="relative z-10 h-full w-full">{children}</div>
        </div>
      </div>
    </div>
  );
};
