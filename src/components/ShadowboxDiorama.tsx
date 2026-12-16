import React, { useCallback, useRef } from 'react';
import battleStreetBg from '../assets/images/battle_street_bg_1797407606953.jpg';
import { AreaTheme } from '../game/areas';
import { DioramaMood } from '../game/types';

interface ShadowboxDioramaProps {
  mood?: DioramaMood;
  shake?: boolean;
  dimBackdrop?: boolean;
  useBattleBg?: boolean;
  areaTheme?: AreaTheme;
  children: React.ReactNode;
}

const MOOD_SKY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'linear-gradient(180deg, #436175 0%, #587589 48%, #778b94 100%)',
  DUSK_ELITE: 'linear-gradient(180deg, #3b3f58 0%, #635361 52%, #8d6858 100%)',
  MIDNIGHT_BOSS: 'linear-gradient(180deg, #252b3b 0%, #393b4f 55%, #5b4348 100%)',
  WARM_SHOP: 'linear-gradient(180deg, #566e7d 0%, #7c8480 50%, #aa9272 100%)',
};

const CANAL_SKY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'linear-gradient(180deg, #1f2b47 0%, #443a59 42%, #8f584f 74%, #c78358 100%)',
  DUSK_ELITE: 'linear-gradient(180deg, #1a213b 0%, #3c2f4f 44%, #7a4242 78%, #a66249 100%)',
  MIDNIGHT_BOSS: 'linear-gradient(180deg, #11182c 0%, #242640 48%, #4b3140 82%, #6d4745 100%)',
  WARM_SHOP: 'linear-gradient(180deg, #27324a 0%, #50435b 44%, #9c6a53 76%, #cf9564 100%)',
};

const GARDEN_SKY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'linear-gradient(180deg, #3e6b6b 0%, #6d947f 44%, #c4a66e 78%, #df9d66 100%)',
  DUSK_ELITE: 'linear-gradient(180deg, #2e4c52 0%, #5c6e63 44%, #a87c54 78%, #bf7852 100%)',
  MIDNIGHT_BOSS: 'linear-gradient(180deg, #1e2e36 0%, #324440 48%, #5e4b45 80%, #7d5846 100%)',
  WARM_SHOP: 'linear-gradient(180deg, #4b736f 0%, #7d9b7e 44%, #cca86e 78%, #e3ad72 100%)',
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
  useBattleBg = false,
  areaTheme = 'CITY_STREET',
  children,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const isCanal = areaTheme === 'CANAL_DOCKS';
  const isGarden = areaTheme === 'ROOFTOP_GARDENS';

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!useBattleBg || !stageRef.current) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      stageRef.current.style.setProperty('--parallax-x', nx.toFixed(3));
      stageRef.current.style.setProperty('--parallax-y', ny.toFixed(3));
    },
    [useBattleBg]
  );

  const handlePointerLeave = useCallback(() => {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--parallax-x', '0');
    stageRef.current.style.setProperty('--parallax-y', '0');
  }, []);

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
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative h-full w-full overflow-hidden rounded-[2px]"
          style={{
            background: isCanal
              ? CANAL_SKY[mood]
              : isGarden
              ? GARDEN_SKY[mood]
              : MOOD_SKY[mood],
          }}
        >
          {isCanal ? (
            /* Area 2: Canal Docks Evening Papercraft Diorama (water, warehouses, cranes, pier) */
            <svg
              viewBox="0 0 1440 810"
              preserveAspectRatio="xMidYMax slice"
              className={`pointer-events-none absolute inset-0 h-full w-full ${
                useBattleBg ? 'battle-bg-parallax' : ''
              }`}
              aria-hidden="true"
            >
              <defs>
                <filter id="dockShadow" x="-8%" y="-8%" width="118%" height="122%">
                  <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0c101a" floodOpacity="0.52" />
                </filter>
                <linearGradient id="canalWater" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b5a69" />
                  <stop offset="45%" stopColor="#264352" />
                  <stop offset="100%" stopColor="#162936" />
                </linearGradient>
                <radialGradient id="dockLampHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffe599" stopOpacity="0.92" />
                  <stop offset="40%" stopColor="#f0a848" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#f0a848" stopOpacity="0" />
                </radialGradient>
                <pattern id="corrugatedSteel" width="12" height="12" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="12" stroke="#141922" strokeWidth="1.2" strokeOpacity="0.22" />
                </pattern>
              </defs>

              {/* Soft cut-paper evening clouds */}
              <path d="M0 155 Q190 120 380 152 T760 138 T1140 154 T1440 136 L1440 420 L0 420 Z" fill="#594661" opacity="0.34" />
              {/* Warm crescent moon */}
              <g filter="url(#dockShadow)">
                <circle cx="1090" cy="128" r="46" fill="#f5dfb3" opacity="0.92" />
                <circle cx="1108" cy="116" r="40" fill="#2c304a" />
              </g>

              {/* Tall steel-truss harbor cranes silhouetted against the dusk sky */}
              <g stroke="#212836" strokeWidth="5" fill="none" opacity="0.88" filter="url(#dockShadow)">
                {/* Left Crane */}
                <path d="M245 450 L268 180 L302 180 L324 450" strokeWidth="6" />
                <line x1="254" y1="360" x2="315" y2="360" />
                <line x1="262" y1="270" x2="309" y2="270" />
                <line x1="254" y1="360" x2="309" y2="270" strokeWidth="3" />
                <line x1="315" y1="360" x2="262" y2="270" strokeWidth="3" />
                {/* Crane boom arm */}
                <path d="M168 178 L468 122 L470 136 L172 194 Z" fill="#283142" stroke="#181d26" strokeWidth="3" />
                <line x1="286" y1="120" x2="462" y2="128" strokeWidth="3" />
                <line x1="286" y1="120" x2="174" y2="180" strokeWidth="3" />
                <line x1="452" y1="138" x2="452" y2="290" strokeWidth="2.5" strokeDasharray="6 4" />
                <path d="M444 290 L460 290 L452 308 Z" fill="#c98e46" stroke="#1b1512" strokeWidth="2" />

                {/* Right Crane */}
                <path d="M1110 455 L1132 205 L1164 205 L1185 455" strokeWidth="6" />
                <line x1="1120" y1="365" x2="1176" y2="365" />
                <line x1="1126" y1="280" x2="1170" y2="280" />
                <line x1="1120" y1="365" x2="1170" y2="280" strokeWidth="3" />
                <path d="M960 156 L1245 204 L1242 216 L958 170 Z" fill="#283142" stroke="#181d26" strokeWidth="3" />
                <line x1="1148" y1="142" x2="964" y2="162" strokeWidth="3" />
                <line x1="986" y1="176" x2="986" y2="318" strokeWidth="2.5" strokeDasharray="6 4" />
                <rect x="954" y="318" width="64" height="32" fill="#8f4a37" stroke="#1d1412" strokeWidth="2.5" />
              </g>

              {/* Distant opposite-bank warehouses */}
              <g filter="url(#dockShadow)">
                <rect x="0" y="360" width="215" height="170" fill="#3a4c5e" />
                <polygon points="0,360 108,322 215,360" fill="#2d3b4a" />
                <rect x="0" y="360" width="215" height="170" fill="url(#corrugatedSteel)" />

                <rect x="200" y="388" width="275" height="145" fill="#6f4638" />
                <rect x="200" y="388" width="275" height="145" fill="url(#corrugatedSteel)" />
                <rect x="192" y="376" width="290" height="16" fill="#4f3228" />
                {[228, 304, 384].map((wx, i) => (
                  <rect key={`wh1-${i}`} x={wx} y="418" width="44" height="32" fill={i === 1 ? '#f2bf66' : '#262d36'} opacity="0.82" />
                ))}
                {/* Cargo arched bay door */}
                <rect x="308" y="472" width="64" height="58" fill="#24272c" />

                <rect x="495" y="412" width="240" height="122" fill="#4b5a55" />
                <rect x="495" y="412" width="240" height="122" fill="url(#corrugatedSteel)" />
                <polygon points="495,412 615,376 735,412" fill="#35423e" />
                <rect x="548" y="440" width="38" height="24" fill="#f0ba60" opacity="0.7" />
                <rect x="618" y="440" width="38" height="24" fill="#283133" />

                <rect x="752" y="372" width="286" height="162" fill="#5b4340" />
                <rect x="752" y="372" width="286" height="162" fill="url(#corrugatedSteel)" />
                <rect x="744" y="358" width="302" height="16" fill="#3c2b29" />
                {[786, 868, 950].map((wx, i) => (
                  <rect key={`wh2-${i}`} x={wx} y="404" width="46" height="34" fill={i !== 1 ? '#f5c46b' : '#262930'} opacity="0.85" />
                ))}
                <rect x="854" y="468" width="72" height="62" fill="#232024" />

                <rect x="1062" y="346" width="380" height="188" fill="#38495c" />
                <polygon points="1062,346 1252,302 1442,346" fill="#273442" />
                <rect x="1062" y="346" width="380" height="188" fill="url(#corrugatedSteel)" />
                {[1108, 1200, 1296].map((wx, i) => (
                  <rect key={`wh3-${i}`} x={wx} y="392" width="48" height="38" fill={i === 0 ? '#f5c46b' : '#232d38'} opacity="0.82" />
                ))}
              </g>

              {/* Opposite dock wall lip */}
              <rect x="0" y="520" width="1440" height="18" fill="#272b30" />

              {/* Canal water basin with cut-paper ripples & glowing reflections */}
              <rect x="0" y="536" width="1440" height="156" fill="url(#canalWater)" />
              {/* Distant warm window reflections */}
              {[326, 566, 810, 972, 1132].map((rx, i) => (
                <g key={`ref-${i}`} opacity="0.34">
                  <rect x={rx - 14} y="546" width="28" height="6" rx="3" fill="#f2bd63" />
                  <rect x={rx - 22} y="562" width="44" height="5" rx="2.5" fill="#e8a64d" />
                  <rect x={rx - 10} y="578" width="20" height="4" rx="2" fill="#f2bd63" />
                </g>
              ))}
              {/* Layered water wave stripes */}
              {[
                { y: 560, fill: '#355868' },
                { y: 598, fill: '#2a4a59' },
                { y: 636, fill: '#1f3a47' },
              ].map((wave, i) => (
                <path
                  key={`wave-${i}`}
                  d={`M0 ${wave.y} Q180 ${wave.y - 8} 360 ${wave.y} T720 ${wave.y} T1080 ${wave.y} T1440 ${wave.y} L1440 692 L0 692 Z`}
                  fill={wave.fill}
                  opacity="0.72"
                />
              ))}

              {/* Foreground wooden pier deck & timber pilings */}
              <g filter="url(#dockShadow)">
                {/* Dark pilings dipping into water */}
                {[95, 360, 680, 1020, 1320].map((px, i) => (
                  <rect key={`piling-${i}`} x={px} y="622" width="38" height="90" fill="#473326" stroke="#211610" strokeWidth="2.5" />
                ))}
                {/* Pier deck surface */}
                <rect x="0" y="676" width="1440" height="136" fill="#5e4635" />
                <rect x="0" y="676" width="1440" height="14" fill="#7c5d45" />
                {/* Plank seam lines */}
                {[706, 738, 772].map((py, i) => (
                  <line key={`plank-${i}`} x1="0" y1={py} x2="1440" y2={py} stroke="#36251a" strokeWidth="2.5" opacity="0.7" />
                ))}
                {[120, 310, 520, 760, 990, 1220].map((sx, i) => (
                  <line key={`seam-${i}`} x1={sx} y1="690" x2={sx + (i % 2 === 0 ? 18 : -18)} y2="812" stroke="#36251a" strokeWidth="2" opacity="0.45" />
                ))}
                {/* Iron mooring bollards */}
                {[215, 1190].map((bx, i) => (
                  <g key={`bollard-${i}`}>
                    <rect x={bx} y="654" width="24" height="30" rx="3" fill="#2e3136" stroke="#18191c" strokeWidth="2.5" />
                    <rect x={bx - 5} y="648" width="34" height="8" rx="2" fill="#3c4047" stroke="#18191c" strokeWidth="2" />
                  </g>
                ))}
              </g>

              {/* Warm glowing dock lanterns */}
              {[
                { x: 108, yBase: 678, scale: 1.0 },
                { x: 1332, yBase: 678, scale: 1.0 },
              ].map((lamp, idx) => (
                <g key={`dlamp-${idx}`} transform={`translate(${lamp.x}, ${lamp.yBase}) scale(${lamp.scale})`}>
                  <rect x="-7" y="-20" width="14" height="22" fill="#2b2624" />
                  <rect x="-4" y="-196" width="8" height="178" fill="#36302d" />
                  <polygon points="-14,-236 14,-236 10,-196 -10,-196" fill="#f7cf73" stroke="#241e1a" strokeWidth="3" />
                  <polygon points="-18,-236 0,-252 18,-236" fill="#241e1a" />
                  <circle cx="0" cy="-216" r="64" fill="url(#dockLampHalo)" className="animate-lamp-glow" />
                </g>
              ))}
            </svg>
          ) : isGarden ? (
            /* Area 3: Rooftop Gardens Golden-Hour Papercraft Diorama (greenhouse, pergolas, string lights, planters) */
            <svg
              viewBox="0 0 1440 810"
              preserveAspectRatio="xMidYMax slice"
              className={`pointer-events-none absolute inset-0 h-full w-full ${
                useBattleBg ? 'battle-bg-parallax' : ''
              }`}
              aria-hidden="true"
            >
              <defs>
                <filter id="gardenShadow" x="-8%" y="-8%" width="118%" height="122%">
                  <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#182218" floodOpacity="0.45" />
                </filter>
                <linearGradient id="glassPane" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d8efe2" stopOpacity="0.88" />
                  <stop offset="55%" stopColor="#9ec2b0" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#f0ca86" stopOpacity="0.72" />
                </linearGradient>
                <radialGradient id="festoonGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fff2b8" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#f5be5c" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#f5be5c" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft cut-paper golden-hour clouds & warm sun disc */}
              <path
                d="M0 175 Q220 135 440 168 T880 152 T1300 170 L1440 158 L1440 440 L0 440 Z"
                fill="#e8d6b0"
                opacity="0.28"
              />
              <g filter="url(#gardenShadow)">
                <circle
                  cx={mood === 'MIDNIGHT_BOSS' ? 1080 : 320}
                  cy={mood === 'MIDNIGHT_BOSS' ? 128 : 152}
                  r="58"
                  fill={mood === 'MIDNIGHT_BOSS' ? '#ece0c4' : '#f7dc96'}
                  opacity={mood === 'MIDNIGHT_BOSS' ? 0.72 : 0.85}
                />
              </g>

              {/* Distant rooftop silhouettes & far glass dome */}
              <g filter="url(#gardenShadow)" opacity="0.78">
                <rect x="0" y="340" width="220" height="220" fill="#5e7060" />
                <rect x="210" y="390" width="160" height="170" fill="#7c6c56" />
                <path d="M520 430 A145 145 0 0 1 810 430 Z" fill="#6d8f7e" stroke="#364f42" strokeWidth="4" />
                <rect x="1080" y="355" width="210" height="205" fill="#647864" />
                <rect x="1280" y="315" width="160" height="245" fill="#546657" />
              </g>

              {/* Left cedar pergola structure */}
              <g filter="url(#gardenShadow)">
                <rect x="44" y="292" width="280" height="22" fill="#8c5b37" stroke="#3d2414" strokeWidth="2.5" />
                <rect x="30" y="274" width="308" height="20" fill="#a66f42" stroke="#3d2414" strokeWidth="2.5" />
                {[68, 128, 188, 248, 300].map((px, i) => (
                  <rect key={`lbeam-${i}`} x={px} y="264" width="14" height="22" fill="#70472a" />
                ))}
                <rect x="66" y="314" width="24" height="310" fill="#784c2c" stroke="#382212" strokeWidth="2.5" />
                <rect x="276" y="314" width="24" height="310" fill="#784c2c" stroke="#382212" strokeWidth="2.5" />
                {/* Hanging ivy fronds */}
                {[92, 146, 206, 256].map((vx, i) => (
                  <path
                    key={`livy-${i}`}
                    d={`M${vx} 312 Q${vx - 14} ${372 + (i % 2) * 34} ${vx + 6} ${438 + (i % 2) * 28}`}
                    fill="none"
                    stroke="#3f6e3c"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                ))}
              </g>

              {/* Central pitched glass conservatory greenhouse */}
              <g filter="url(#gardenShadow)">
                {/* Greenhouse stone base */}
                <rect x="412" y="512" width="616" height="122" fill="#a89882" stroke="#473d32" strokeWidth="3" />
                {/* Glass wall panes */}
                <rect x="424" y="346" width="592" height="168" fill="url(#glassPane)" stroke="#384f40" strokeWidth="5" />
                {/* Conservatory pitched glass roof */}
                <polygon
                  points="396,346 720,206 1044,346"
                  fill="url(#glassPane)"
                  stroke="#384f40"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
                {/* Ornate roof ridge crest */}
                <line x1="720" y1="184" x2="720" y2="514" stroke="#384f40" strokeWidth="5" />
                <circle cx="720" cy="182" r="10" fill="#d9a44c" stroke="#382914" strokeWidth="2.5" />
                {/* Window mullions */}
                {[498, 572, 646, 794, 868, 942].map((mx, i) => (
                  <line key={`mull-${i}`} x1={mx} y1="346" x2={mx} y2="514" stroke="#3d5746" strokeWidth="4" />
                ))}
                <line x1="424" y1="426" x2="1016" y2="426" stroke="#3d5746" strokeWidth="4" />
                {/* Arched double greenhouse doorway */}
                <path d="M668 628 L668 470 A52 52 0 0 1 772 470 L772 628 Z" fill="#3a5241" stroke="#223026" strokeWidth="4" />
                <path d="M678 622 L678 476 A42 42 0 0 1 762 476 L762 622 Z" fill="#e8ba62" opacity="0.58" />
                <line x1="720" y1="434" x2="720" y2="622" stroke="#2a3d30" strokeWidth="4" />
                {/* Silhouetted leafy palms inside conservatory */}
                <circle cx="520" cy="468" r="46" fill="#467045" opacity="0.55" />
                <circle cx="576" cy="486" r="38" fill="#598a52" opacity="0.52" />
                <circle cx="918" cy="464" r="48" fill="#467045" opacity="0.55" />
                <circle cx="854" cy="488" r="36" fill="#5f9154" opacity="0.5" />
              </g>

              {/* Right cedar pergola structure */}
              <g filter="url(#gardenShadow)">
                <rect x="1116" y="292" width="280" height="22" fill="#8c5b37" stroke="#3d2414" strokeWidth="2.5" />
                <rect x="1102" y="274" width="308" height="20" fill="#a66f42" stroke="#3d2414" strokeWidth="2.5" />
                {[1128, 1188, 1248, 1308, 1364].map((px, i) => (
                  <rect key={`rbeam-${i}`} x={px} y="264" width="14" height="22" fill="#70472a" />
                ))}
                <rect x="1138" y="314" width="24" height="310" fill="#784c2c" stroke="#382212" strokeWidth="2.5" />
                <rect x="1348" y="314" width="24" height="310" fill="#784c2c" stroke="#382212" strokeWidth="2.5" />
                {[1166, 1226, 1286, 1336].map((vx, i) => (
                  <path
                    key={`rivy-${i}`}
                    d={`M${vx} 312 Q${vx + 14} ${368 + (i % 2) * 32} ${vx - 6} ${432 + (i % 2) * 26}`}
                    fill="none"
                    stroke="#3f6e3c"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                ))}
              </g>

              {/* Draped festoon string lights */}
              <g>
                <path d="M292 328 Q420 398 548 342" fill="none" stroke="#2c241c" strokeWidth="3" />
                <path d="M892 342 Q1020 398 1148 328" fill="none" stroke="#2c241c" strokeWidth="3" />
                {[
                  { x: 342, y: 356 },
                  { x: 396, y: 374 },
                  { x: 452, y: 372 },
                  { x: 504, y: 358 },
                  { x: 938, y: 358 },
                  { x: 990, y: 372 },
                  { x: 1046, y: 374 },
                  { x: 1098, y: 356 },
                ].map((bulb, i) => (
                  <g key={`bulb-${i}`}>
                    <circle cx={bulb.x} cy={bulb.y + 8} r="28" fill="url(#festoonGlow)" className="animate-lamp-glow" />
                    <circle cx={bulb.x} cy={bulb.y + 8} r="7" fill="#fff1bd" stroke="#332618" strokeWidth="1.8" />
                  </g>
                ))}
              </g>

              {/* Terracotta planter boxes & layered foliage */}
              <g filter="url(#gardenShadow)">
                {/* Left planter */}
                <path d="M98 584 Q124 522 158 552 Q186 508 214 556 Q244 532 260 584 Z" fill="#4f7d42" stroke="#24381e" strokeWidth="2.5" />
                <circle cx="144" cy="560" r="8" fill="#d96b43" />
                <circle cx="192" cy="542" r="9" fill="#e8b84f" />
                <circle cx="228" cy="562" r="7" fill="#cf5746" />
                <rect x="86" y="582" width="190" height="72" rx="3" fill="#ad5a3b" stroke="#3b1d12" strokeWidth="2.8" />
                <rect x="78" y="574" width="206" height="14" rx="2" fill="#c46e4c" stroke="#3b1d12" strokeWidth="2.4" />

                {/* Right planter */}
                <path d="M1180 584 Q1206 520 1240 552 Q1268 510 1296 558 Q1324 530 1344 584 Z" fill="#4f7d42" stroke="#24381e" strokeWidth="2.5" />
                <circle cx="1224" cy="560" r="8" fill="#e8b84f" />
                <circle cx="1272" cy="540" r="9" fill="#d96b43" />
                <circle cx="1312" cy="564" r="7" fill="#e8b84f" />
                <rect x="1164" y="582" width="190" height="72" rx="3" fill="#ad5a3b" stroke="#3b1d12" strokeWidth="2.8" />
                <rect x="1156" y="574" width="206" height="14" rx="2" fill="#c46e4c" stroke="#3b1d12" strokeWidth="2.4" />
              </g>

              {/* Low rooftop stone parapet */}
              <rect x="0" y="618" width="1440" height="22" fill="#c7bc9f" stroke="#52493b" strokeWidth="2" />
              <rect x="0" y="640" width="1440" height="36" fill="#9c927d" />

              {/* Foreground warm cedar deck & mossy stone tiles */}
              <g filter="url(#gardenShadow)">
                <rect x="0" y="676" width="1440" height="136" fill="#7c5b3e" />
                <rect x="0" y="676" width="1440" height="14" fill="#9c7552" />
                {[706, 738, 772].map((py, i) => (
                  <line key={`gplank-${i}`} x1="0" y1={py} x2="1440" y2={py} stroke="#47301e" strokeWidth="2.5" opacity="0.65" />
                ))}
                {[150, 360, 580, 820, 1060, 1280].map((sx, i) => (
                  <line key={`gseam-${i}`} x1={sx} y1="690" x2={sx + (i % 2 === 0 ? 18 : -18)} y2="812" stroke="#47301e" strokeWidth="2" opacity="0.4" />
                ))}
                {/* Brass garden lantern bollards */}
                {[296, 1126].map((bx, i) => (
                  <g key={`gbollard-${i}`}>
                    <rect x={bx} y="642" width="20" height="40" rx="3" fill="#3a4538" stroke="#1e241d" strokeWidth="2.2" />
                    <rect x={bx + 3} y="648" width="14" height="16" fill="#f7cf73" />
                    <circle cx={bx + 10} cy="656" r="34" fill="url(#festoonGlow)" className="animate-lamp-glow" />
                    <polygon points={`${bx - 4},642 ${bx + 10},632 ${bx + 24},642`} fill="#2c362a" />
                  </g>
                ))}
              </g>
            </svg>
          ) : useBattleBg ? (
            <>
              <img
                src={battleStreetBg}
                alt="Papercraft city street battle stage"
                referrerPolicy="no-referrer"
                draggable={false}
                className={`battle-bg-parallax pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-bottom ${
                  mood === 'MIDNIGHT_BOSS'
                    ? 'brightness-[0.72] saturate-[0.9] contrast-[1.08]'
                    : mood === 'DUSK_ELITE'
                    ? 'brightness-[0.86] saturate-[1.06] sepia-[0.14]'
                    : ''
                }`}
              />
              {/* Subtle ambient ground-depth shadow along lower road edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#18110c]/32 via-[#18110c]/8 to-transparent"
              />
            </>
          ) : (
          /* Paper-Crafted City-Street Diorama SVG Scene */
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
          )}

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
