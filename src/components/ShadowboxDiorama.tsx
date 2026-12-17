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
  DAY_ALLEY: 'linear-gradient(180deg, #3c5669 0%, #506a7d 48%, #6d7f87 100%)',
  DUSK_ELITE: 'linear-gradient(180deg, #34384e 0%, #574956 52%, #7d5b4d 100%)',
  MIDNIGHT_BOSS: 'linear-gradient(180deg, #202533 0%, #313345 55%, #4d393e 100%)',
  WARM_SHOP: 'linear-gradient(180deg, #4b616e 0%, #6d7572 50%, #998265 100%)',
};

const CANAL_SKY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'linear-gradient(180deg, #1b253d 0%, #3a324d 42%, #7a4b44 74%, #ad6f4b 100%)',
  DUSK_ELITE: 'linear-gradient(180deg, #161d33 0%, #332844 44%, #693939 78%, #91553f 100%)',
  MIDNIGHT_BOSS: 'linear-gradient(180deg, #0e1424 0%, #1e2036 48%, #3f2936 82%, #5c3c3a 100%)',
  WARM_SHOP: 'linear-gradient(180deg, #222c40 0%, #453a4f 44%, #875c48 76%, #b58256 100%)',
};

const GARDEN_SKY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'linear-gradient(180deg, #345c5c 0%, #5d806e 44%, #ad915f 78%, #c78b59 100%)',
  DUSK_ELITE: 'linear-gradient(180deg, #264045 0%, #4e5e54 44%, #946c49 78%, #ab6a48 100%)',
  MIDNIGHT_BOSS: 'linear-gradient(180deg, #19262d 0%, #2a3936 48%, #50403b 80%, #6b4b3c 100%)',
  WARM_SHOP: 'linear-gradient(180deg, #406360 0%, #6d886e 44%, #b59561 78%, #cc9a64 100%)',
};

const MOOD_OVERLAY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'rgba(16, 11, 8, 0.08)',
  DUSK_ELITE: 'rgba(55, 26, 18, 0.18)',
  MIDNIGHT_BOSS: 'rgba(14, 12, 24, 0.28)',
  WARM_SHOP: 'rgba(130, 86, 35, 0.12)',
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
          {/* Background diorama layer (parallax on whole scene; darkening only on upper backdrop so lit ground makes cards pop) */}
          <div
            className={`pointer-events-none absolute inset-0 ${
              useBattleBg ? 'battle-bg-parallax' : ''
            }`}
            aria-hidden="true"
          >
            {isCanal ? (
              <>
                {/* Area 2 Upper Backdrop: Dusk sky, cranes, warehouses & canal water behind the pier */}
                <div
                  className={`absolute inset-x-0 top-0 h-[50%] overflow-hidden ${
                    useBattleBg ? 'brightness-[0.80] saturate-[0.86] contrast-[0.96]' : ''
                  }`}
                >
                  <svg
                    viewBox="0 0 1440 440"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                  >
                    <defs>
                      <filter id="dockShadow" x="-8%" y="-8%" width="118%" height="122%">
                        <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#0c101a" floodOpacity="0.48" />
                      </filter>
                      <linearGradient id="canalWater" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#355362" />
                        <stop offset="48%" stopColor="#233d4b" />
                        <stop offset="100%" stopColor="#142531" />
                      </linearGradient>
                      <pattern id="corrugatedSteel" width="12" height="12" patternUnits="userSpaceOnUse">
                        <line x1="0" y1="0" x2="0" y2="12" stroke="#141922" strokeWidth="1.2" strokeOpacity="0.22" />
                      </pattern>
                    </defs>

                    {/* Soft cut-paper evening clouds */}
                    <path d="M0 95 Q190 68 380 94 T760 82 T1140 96 T1440 80 L1440 270 L0 270 Z" fill="#4f3e57" opacity="0.34" />
                    {/* Warm crescent moon */}
                    <g filter="url(#dockShadow)">
                      <circle cx="1090" cy="64" r="34" fill="#ecd5a8" opacity="0.86" />
                      <circle cx="1104" cy="55" r="29" fill="#272b42" />
                    </g>

                    {/* Tall steel harbor cranes silhouetted against the dusk sky */}
                    <g stroke="#1e2431" strokeWidth="4.5" fill="none" opacity="0.86" filter="url(#dockShadow)">
                      {/* Left Crane */}
                      <path d="M245 268 L268 88 L298 88 L320 268" strokeWidth="5" />
                      <line x1="254" y1="205" x2="312" y2="205" />
                      <line x1="262" y1="145" x2="305" y2="145" />
                      <line x1="254" y1="205" x2="305" y2="145" strokeWidth="2.5" />
                      <line x1="312" y1="205" x2="262" y2="145" strokeWidth="2.5" />
                      <path d="M174 86 L458 48 L460 60 L178 98 Z" fill="#242c3b" stroke="#151921" strokeWidth="2.5" />
                      <line x1="284" y1="48" x2="452" y2="54" strokeWidth="2.5" />
                      <line x1="284" y1="48" x2="180" y2="88" strokeWidth="2.5" />
                      <line x1="444" y1="62" x2="444" y2="174" strokeWidth="2" strokeDasharray="5 4" />
                      <path d="M437 174 L451 174 L444 188 Z" fill="#b8813e" stroke="#1b1512" strokeWidth="1.8" />

                      {/* Right Crane */}
                      <path d="M1112 270 L1132 102 L1162 102 L1182 270" strokeWidth="5" />
                      <line x1="1121" y1="208" x2="1174" y2="208" />
                      <line x1="1127" y1="150" x2="1168" y2="150" />
                      <line x1="1121" y1="208" x2="1168" y2="150" strokeWidth="2.5" />
                      <path d="M968 68 L1242 100 L1240 112 L966 80 Z" fill="#242c3b" stroke="#151921" strokeWidth="2.5" />
                      <line x1="1148" y1="58" x2="972" y2="74" strokeWidth="2.5" />
                      <line x1="992" y1="84" x2="992" y2="184" strokeWidth="2" strokeDasharray="5 4" />
                      <rect x="964" y="184" width="56" height="26" fill="#7d4030" stroke="#1d1412" strokeWidth="2" />
                    </g>

                    {/* Distant opposite-bank warehouses */}
                    <g filter="url(#dockShadow)">
                      <rect x="0" y="166" width="215" height="114" fill="#334354" />
                      <polygon points="0,166 108,136 215,166" fill="#263340" />
                      <rect x="0" y="166" width="215" height="114" fill="url(#corrugatedSteel)" />

                      <rect x="200" y="184" width="275" height="96" fill="#5e3b30" />
                      <rect x="200" y="184" width="275" height="96" fill="url(#corrugatedSteel)" />
                      <rect x="192" y="175" width="290" height="12" fill="#442b22" />
                      {[228, 304, 384].map((wx, i) => (
                        <rect key={`wh1-${i}`} x={wx} y="204" width="40" height="24" fill={i === 1 ? '#e2ae58' : '#20262e'} opacity="0.78" />
                      ))}
                      <rect x="312" y="238" width="56" height="40" fill="#1e2024" />

                      <rect x="495" y="196" width="240" height="84" fill="#3f4d49" />
                      <rect x="495" y="196" width="240" height="84" fill="url(#corrugatedSteel)" />
                      <polygon points="495,196 615,170 735,196" fill="#2d3834" />
                      <rect x="548" y="216" width="34" height="18" fill="#dfa952" opacity="0.65" />
                      <rect x="618" y="216" width="34" height="18" fill="#222a2c" />

                      <rect x="752" y="172" width="286" height="108" fill="#4f3a37" />
                      <rect x="752" y="172" width="286" height="108" fill="url(#corrugatedSteel)" />
                      <rect x="744" y="162" width="302" height="12" fill="#342523" />
                      {[786, 868, 950].map((wx, i) => (
                        <rect key={`wh2-${i}`} x={wx} y="194" width="42" height="26" fill={i !== 1 ? '#e6b45e' : '#202228'} opacity="0.8" />
                      ))}
                      <rect x="858" y="236" width="66" height="42" fill="#1e1c20" />

                      <rect x="1062" y="156" width="380" height="124" fill="#314052" />
                      <polygon points="1062,156 1252,122 1442,156" fill="#222d3b" />
                      <rect x="1062" y="156" width="380" height="124" fill="url(#corrugatedSteel)" />
                      {[1108, 1200, 1296].map((wx, i) => (
                        <rect key={`wh3-${i}`} x={wx} y="186" width="44" height="28" fill={i === 0 ? '#e6b45e' : '#1e2730'} opacity="0.78" />
                      ))}
                    </g>

                    {/* Opposite dock wall lip */}
                    <rect x="0" y="272" width="1440" height="12" fill="#212428" />

                    {/* Canal water clearly behind the wide wooden pier */}
                    <rect x="0" y="282" width="1440" height="158" fill="url(#canalWater)" />
                    {[324, 565, 808, 970, 1130].map((rx, i) => (
                      <g key={`ref-${i}`} opacity="0.32">
                        <rect x={rx - 14} y="294" width="28" height="5" rx="2.5" fill="#e5b15a" />
                        <rect x={rx - 22} y="310" width="44" height="4" rx="2" fill="#d99743" />
                        <rect x={rx - 10} y="326" width="20" height="4" rx="2" fill="#e5b15a" />
                      </g>
                    ))}
                    {[
                      { y: 312, fill: '#2e4d5c' },
                      { y: 350, fill: '#24404e' },
                      { y: 392, fill: '#1a313d' },
                    ].map((wave, i) => (
                      <path
                        key={`wave-${i}`}
                        d={`M0 ${wave.y} Q180 ${wave.y - 7} 360 ${wave.y} T720 ${wave.y} T1080 ${wave.y} T1440 ${wave.y} L1440 440 L0 440 Z`}
                        fill={wave.fill}
                        opacity="0.76"
                      />
                    ))}

                    {/* Timber pilings rising from water along pier edge */}
                    {[110, 385, 720, 1055, 1330].map((px, i) => (
                      <g key={`piling-${i}`}>
                        <rect x={px - 18} y="388" width="36" height="52" fill="#3b291e" stroke="#1a110c" strokeWidth="2.5" />
                        <ellipse cx={px} cy="436" rx="34" ry="6" fill="#0f1d26" opacity="0.5" />
                      </g>
                    ))}
                  </svg>
                </div>

                {/* Area 2 Lower Ground Plane: Wide wooden pier in perspective filling the lower half */}
                <div className="absolute inset-x-0 top-[47%] bottom-0 overflow-hidden">
                  <svg
                    viewBox="0 0 1440 440"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                  >
                    <defs>
                      <linearGradient id="pierWoodGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#947050" />
                        <stop offset="45%" stopColor="#7c5b40" />
                        <stop offset="100%" stopColor="#634831" />
                      </linearGradient>
                      <linearGradient id="pierHorizonShade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1c120b" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#1c120b" stopOpacity="0" />
                      </linearGradient>
                      <radialGradient id="pierLampPool" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fae08c" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#fae08c" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Pier deck base */}
                    <rect x="0" y="14" width="1440" height="426" fill="url(#pierWoodGrad)" />

                    {/* Alternating subtle longitudinal plank bands in 1-point perspective (VP = 720, -180) */}
                    {[-7, -5, -3, -1, 1, 3, 5].map((band) => {
                      const xTopL = 720 + band * 110;
                      const xTopR = 720 + (band + 1) * 110;
                      const scaleBot = (440 + 180) / (14 + 180);
                      const xBotL = 720 + band * 110 * scaleBot;
                      const xBotR = 720 + (band + 1) * 110 * scaleBot;
                      return (
                        <polygon
                          key={`pband-${band}`}
                          points={`${xTopL},14 ${xTopR},14 ${xBotR},440 ${xBotL},440`}
                          fill={band % 2 === 0 ? '#a8815d' : '#422c1d'}
                          opacity={band % 2 === 0 ? 0.16 : 0.10}
                        />
                      );
                    })}

                    {/* Converging perspective plank seams */}
                    {[-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                      const xTop = 720 + i * 110;
                      const scaleBot = (440 + 180) / (14 + 180);
                      const xBot = 720 + i * 110 * scaleBot;
                      return (
                        <line
                          key={`pseam-${i}`}
                          x1={xTop}
                          y1="14"
                          x2={xBot}
                          y2="440"
                          stroke="#382416"
                          strokeWidth="2.2"
                          opacity="0.58"
                        />
                      );
                    })}

                    {/* Horizontal cross-plank lines widening toward foreground */}
                    {[38, 70, 112, 166, 232, 312, 404].map((py, i) => (
                      <line
                        key={`hplank-${i}`}
                        x1="0"
                        y1={py}
                        x2="1440"
                        y2={py}
                        stroke="#3b2618"
                        strokeWidth={1.6 + i * 0.25}
                        opacity="0.46"
                      />
                    ))}

                    {/* Heavy timber front/back edge bumper along water */}
                    <rect x="0" y="0" width="1440" height="18" fill="#a8805d" />
                    <rect x="0" y="0" width="1440" height="5" fill="#c79e76" opacity="0.82" />
                    <line x1="0" y1="18" x2="1440" y2="18" stroke="#3b2618" strokeWidth="3" />

                    {/* Iron mooring bollards along back pier edge */}
                    {[185, 1230].map((bx, i) => (
                      <g key={`pbollard-${i}`}>
                        <rect x={bx} y="6" width="24" height="22" rx="2" fill="#25282c" stroke="#121417" strokeWidth="2" />
                        <rect x={bx - 4} y="2" width="32" height="7" rx="2" fill="#34383e" stroke="#121417" strokeWidth="1.8" />
                      </g>
                    ))}

                    {/* Soft warm dock-lantern glow pools & horizon depth */}
                    <ellipse cx="165" cy="120" rx="180" ry="52" fill="url(#pierLampPool)" />
                    <ellipse cx="1275" cy="120" rx="180" ry="52" fill="url(#pierLampPool)" />
                    <rect x="0" y="18" width="1440" height="52" fill="url(#pierHorizonShade)" />
                  </svg>
                </div>
              </>
            ) : isGarden ? (
              <>
                {/* Area 3 Upper Backdrop: Conservatory greenhouse, pergolas, festoon lights & stone parapet */}
                <div
                  className={`absolute inset-x-0 top-0 h-[50%] overflow-hidden ${
                    useBattleBg ? 'brightness-[0.82] saturate-[0.88] contrast-[0.96]' : ''
                  }`}
                >
                  <svg
                    viewBox="0 0 1440 440"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                  >
                    <defs>
                      <filter id="gardenShadow" x="-8%" y="-8%" width="118%" height="122%">
                        <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#182218" floodOpacity="0.42" />
                      </filter>
                      <linearGradient id="glassPane" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#bdd6c8" stopOpacity="0.82" />
                        <stop offset="55%" stopColor="#86ab99" stopOpacity="0.76" />
                        <stop offset="100%" stopColor="#d6b170" stopOpacity="0.68" />
                      </linearGradient>
                      <radialGradient id="festoonGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#ffefb0" stopOpacity="0.88" />
                        <stop offset="45%" stopColor="#e8b04d" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#e8b04d" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    <path
                      d="M0 105 Q220 82 440 102 T880 92 T1300 104 L1440 96 L1440 270 L0 270 Z"
                      fill="#dccaa4"
                      opacity="0.22"
                    />
                    <g filter="url(#gardenShadow)">
                      <circle
                        cx={mood === 'MIDNIGHT_BOSS' ? 1080 : 320}
                        cy={mood === 'MIDNIGHT_BOSS' ? 76 : 88}
                        r="42"
                        fill={mood === 'MIDNIGHT_BOSS' ? '#dfd4b8' : '#edd18b'}
                        opacity={mood === 'MIDNIGHT_BOSS' ? 0.65 : 0.78}
                      />
                    </g>

                    {/* Distant rooftop silhouettes & glass dome */}
                    <g filter="url(#gardenShadow)" opacity="0.76">
                      <rect x="0" y="182" width="220" height="210" fill="#4f6051" />
                      <rect x="210" y="216" width="160" height="176" fill="#6b5e4b" />
                      <path d="M520 250 A145 145 0 0 1 810 250 Z" fill="#5c7b6b" stroke="#2d4237" strokeWidth="3.5" />
                      <rect x="1080" y="192" width="210" height="200" fill="#546654" />
                      <rect x="1280" y="168" width="160" height="224" fill="#475749" />
                    </g>

                    {/* Left cedar pergola */}
                    <g filter="url(#gardenShadow)">
                      <rect x="44" y="148" width="280" height="18" fill="#7a4e2e" stroke="#331e10" strokeWidth="2.2" />
                      <rect x="30" y="132" width="308" height="18" fill="#915f38" stroke="#331e10" strokeWidth="2.2" />
                      {[68, 128, 188, 248, 300].map((px, i) => (
                        <rect key={`lbeam-${i}`} x={px} y="124" width="14" height="18" fill="#613d24" />
                      ))}
                      <rect x="66" y="166" width="22" height="232" fill="#694326" stroke="#301d0f" strokeWidth="2.2" />
                      <rect x="276" y="166" width="22" height="232" fill="#694326" stroke="#301d0f" strokeWidth="2.2" />
                      {[92, 146, 206, 256].map((vx, i) => (
                        <path
                          key={`livy-${i}`}
                          d={`M${vx} 166 Q${vx - 14} ${216 + (i % 2) * 28} ${vx + 6} ${274 + (i % 2) * 24}`}
                          fill="none"
                          stroke="#355e32"
                          strokeWidth="11"
                          strokeLinecap="round"
                        />
                      ))}
                    </g>

                    {/* Central pitched glass conservatory greenhouse */}
                    <g filter="url(#gardenShadow)">
                      <rect x="412" y="324" width="616" height="84" fill="#8f826f" stroke="#3d342a" strokeWidth="2.8" />
                      <rect x="424" y="190" width="592" height="134" fill="url(#glassPane)" stroke="#314538" strokeWidth="4.5" />
                      <polygon
                        points="396,190 720,76 1044,190"
                        fill="url(#glassPane)"
                        stroke="#314538"
                        strokeWidth="5"
                        strokeLinejoin="round"
                      />
                      <line x1="720" y1="58" x2="720" y2="324" stroke="#314538" strokeWidth="4.5" />
                      <circle cx="720" cy="56" r="8" fill="#c99540" stroke="#302210" strokeWidth="2" />
                      {[498, 572, 646, 794, 868, 942].map((mx, i) => (
                        <line key={`mull-${i}`} x1={mx} y1="190" x2={mx} y2="324" stroke="#354c3d" strokeWidth="3.5" />
                      ))}
                      <line x1="424" y1="256" x2="1016" y2="256" stroke="#354c3d" strokeWidth="3.5" />
                      <path d="M672 406 L672 288 A48 48 0 0 1 768 288 L768 406 Z" fill="#324738" stroke="#1e2b22" strokeWidth="3.5" />
                      <path d="M682 402 L682 294 A38 38 0 0 1 758 294 L758 402 Z" fill="#d9ab56" opacity="0.52" />
                      <line x1="720" y1="258" x2="720" y2="402" stroke="#24362a" strokeWidth="3.5" />
                      <circle cx="520" cy="288" r="40" fill="#3d633c" opacity="0.52" />
                      <circle cx="576" cy="302" r="34" fill="#4d7a47" opacity="0.48" />
                      <circle cx="918" cy="284" r="42" fill="#3d633c" opacity="0.52" />
                      <circle cx="854" cy="304" r="32" fill="#528249" opacity="0.48" />
                    </g>

                    {/* Right cedar pergola */}
                    <g filter="url(#gardenShadow)">
                      <rect x="1116" y="148" width="280" height="18" fill="#7a4e2e" stroke="#331e10" strokeWidth="2.2" />
                      <rect x="1102" y="132" width="308" height="18" fill="#915f38" stroke="#331e10" strokeWidth="2.2" />
                      {[1128, 1188, 1248, 1308, 1364].map((px, i) => (
                        <rect key={`rbeam-${i}`} x={px} y="124" width="14" height="18" fill="#613d24" />
                      ))}
                      <rect x="1138" y="166" width="22" height="232" fill="#694326" stroke="#301d0f" strokeWidth="2.2" />
                      <rect x="1348" y="166" width="22" height="232" fill="#694326" stroke="#301d0f" strokeWidth="2.2" />
                      {[1166, 1226, 1286, 1336].map((vx, i) => (
                        <path
                          key={`rivy-${i}`}
                          d={`M${vx} 166 Q${vx + 14} ${212 + (i % 2) * 26} ${vx - 6} ${268 + (i % 2) * 22}`}
                          fill="none"
                          stroke="#355e32"
                          strokeWidth="11"
                          strokeLinecap="round"
                        />
                      ))}
                    </g>

                    {/* Draped festoon string lights */}
                    <g>
                      <path d="M292 178 Q420 236 548 188" fill="none" stroke="#282018" strokeWidth="2.5" />
                      <path d="M892 188 Q1020 236 1148 178" fill="none" stroke="#282018" strokeWidth="2.5" />
                      {[
                        { x: 342, y: 202 },
                        { x: 396, y: 216 },
                        { x: 452, y: 214 },
                        { x: 504, y: 204 },
                        { x: 938, y: 204 },
                        { x: 990, y: 214 },
                        { x: 1046, y: 216 },
                        { x: 1098, y: 202 },
                      ].map((bulb, i) => (
                        <g key={`bulb-${i}`}>
                          <circle cx={bulb.x} cy={bulb.y + 6} r="24" fill="url(#festoonGlow)" className="animate-lamp-glow" />
                          <circle cx={bulb.x} cy={bulb.y + 6} r="5.5" fill="#faeba8" stroke="#302416" strokeWidth="1.5" />
                        </g>
                      ))}
                    </g>

                    {/* Planter boxes & stone rooftop parapet along the horizon */}
                    <g filter="url(#gardenShadow)">
                      <path d="M98 366 Q124 316 158 340 Q186 304 214 344 Q244 324 260 366 Z" fill="#426b37" stroke="#20301b" strokeWidth="2.2" />
                      <circle cx="144" cy="346" r="7" fill="#c95e38" />
                      <circle cx="192" cy="332" r="8" fill="#dbb048" />
                      <circle cx="228" cy="348" r="6" fill="#bf4c3d" />
                      <rect x="86" y="364" width="190" height="52" rx="3" fill="#944d32" stroke="#33180f" strokeWidth="2.5" />
                      <rect x="78" y="358" width="206" height="12" rx="2" fill="#ab5e40" stroke="#33180f" strokeWidth="2" />

                      <path d="M1180 366 Q1206 314 1240 340 Q1268 306 1296 346 Q1324 322 1344 366 Z" fill="#426b37" stroke="#20301b" strokeWidth="2.2" />
                      <circle cx="1224" cy="346" r="7" fill="#dbb048" />
                      <circle cx="1272" cy="330" r="8" fill="#c95e38" />
                      <circle cx="1312" cy="350" r="6" fill="#dbb048" />
                      <rect x="1164" y="364" width="190" height="52" rx="3" fill="#944d32" stroke="#33180f" strokeWidth="2.5" />
                      <rect x="1156" y="358" width="206" height="12" rx="2" fill="#ab5e40" stroke="#33180f" strokeWidth="2" />
                    </g>

                    <rect x="0" y="396" width="1440" height="16" fill="#a89e84" stroke="#473e32" strokeWidth="2" />
                    <rect x="0" y="412" width="1440" height="28" fill="#807764" />
                  </svg>
                </div>

                {/* Area 3 Lower Ground Plane: Rooftop garden stone promenade & cedar deck in perspective */}
                <div className="absolute inset-x-0 top-[47%] bottom-0 overflow-hidden">
                  <svg
                    viewBox="0 0 1440 440"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                  >
                    <defs>
                      <linearGradient id="gardenCedarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#94704f" />
                        <stop offset="50%" stopColor="#7c5b3e" />
                        <stop offset="100%" stopColor="#664a31" />
                      </linearGradient>
                      <linearGradient id="gardenStoneGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a89e8c" />
                        <stop offset="50%" stopColor="#928876" />
                        <stop offset="100%" stopColor="#787061" />
                      </linearGradient>
                      <linearGradient id="gardenHorizonShade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1b1610" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#1b1610" stopOpacity="0" />
                      </linearGradient>
                      <radialGradient id="gardenLampPool" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fae08a" stopOpacity="0.30" />
                        <stop offset="100%" stopColor="#fae08a" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Flanking cedar deck planks */}
                    <rect x="0" y="0" width="1440" height="440" fill="url(#gardenCedarGrad)" />
                    {[-7, -6, -5, -4, 4, 5, 6, 7].map((i) => {
                      const xTop = 720 + i * 110;
                      const scaleBot = (440 + 160) / 160;
                      const xBot = 720 + i * 110 * scaleBot;
                      return (
                        <line
                          key={`gdeck-${i}`}
                          x1={xTop}
                          y1="0"
                          x2={xBot}
                          y2="440"
                          stroke="#3b2717"
                          strokeWidth="2"
                          opacity="0.50"
                        />
                      );
                    })}

                    {/* Central stone flagstone promenade in 1-point perspective (VP = 720, -160) */}
                    <polygon points="440,0 1000,0 1330,440 110,440" fill="url(#gardenStoneGrad)" />
                    {/* Mossy stone border curb strips */}
                    <polygon points="424,0 444,0 116,440 76,440" fill="#597052" />
                    <polygon points="996,0 1016,0 1364,440 1324,440" fill="#597052" />

                    {/* Perspective stone tile joints */}
                    {[-2, -1, 0, 1, 2].map((i) => {
                      const xTop = 720 + i * 112;
                      const scaleBot = (440 + 160) / 160;
                      const xBot = 720 + i * 112 * scaleBot;
                      return (
                        <line
                          key={`gtile-v-${i}`}
                          x1={xTop}
                          y1="0"
                          x2={xBot}
                          y2="440"
                          stroke="#4f483d"
                          strokeWidth="2"
                          opacity="0.48"
                        />
                      );
                    })}
                    {[34, 76, 128, 192, 270, 362].map((py, i) => (
                      <line
                        key={`gtile-h-${i}`}
                        x1="0"
                        y1={py}
                        x2="1440"
                        y2={py}
                        stroke="#4a4338"
                        strokeWidth={1.6 + i * 0.2}
                        opacity="0.42"
                      />
                    ))}

                    {/* Warm garden lantern glow pools & horizon depth */}
                    <ellipse cx="720" cy="60" rx="220" ry="44" fill="url(#gardenLampPool)" />
                    <ellipse cx="260" cy="110" rx="160" ry="46" fill="url(#gardenLampPool)" />
                    <ellipse cx="1180" cy="110" rx="160" ry="46" fill="url(#gardenLampPool)" />
                    <rect x="0" y="0" width="1440" height="50" fill="url(#gardenHorizonShade)" />
                  </svg>
                </div>
              </>
            ) : (
              <>
                {/* Area 1 Upper Backdrop: City street brownstones & shops ending cleanly at the horizon */}
                <div
                  className={`absolute inset-x-0 top-0 h-[50%] overflow-hidden ${
                    useBattleBg ? 'brightness-[0.82] saturate-[0.88] contrast-[0.96]' : ''
                  }`}
                >
                  {useBattleBg ? (
                    <img
                      src={battleStreetBg}
                      alt="Papercraft city street battle stage"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-[138%] w-full select-none object-cover object-top"
                    />
                  ) : (
                    <svg
                      viewBox="0 0 1440 640"
                      preserveAspectRatio="xMidYMax slice"
                      className="h-full w-full"
                    >
                      <defs>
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

                      <path
                        d="M0 190 Q180 160 340 185 T710 174 T1080 184 T1440 168 L1440 500 L0 500 Z"
                        fill="#5f7482"
                        opacity="0.35"
                      />
                      <circle
                        cx={mood === 'MIDNIGHT_BOSS' ? 1110 : 980}
                        cy={mood === 'MIDNIGHT_BOSS' ? 118 : 132}
                        r={mood === 'MIDNIGHT_BOSS' ? 40 : 44}
                        fill={mood === 'MIDNIGHT_BOSS' ? '#e7dcc2' : '#f0d8a3'}
                        opacity={mood === 'MIDNIGHT_BOSS' ? 0.78 : 0.42}
                        filter="url(#paperLayerShadow)"
                      />

                      <g filter="url(#paperLayerShadow)">
                        <rect x="65" y="195" width="90" height="310" fill="#63707a" />
                        <rect x="148" y="235" width="70" height="270" fill="#7f7568" />
                        <polygon points="480,150 510,150 510,118 525,118 525,150 555,150 555,480 480,480" fill="#718087" />
                        <rect x="615" y="215" width="84" height="295" fill="#8b7d6d" />
                        <rect x="745" y="170" width="96" height="340" fill="#736658" />
                        <rect x="920" y="195" width="110" height="320" fill="#5e6b75" />
                        <rect x="1125" y="210" width="92" height="300" fill="#6e675e" />
                        <rect x="1280" y="185" width="120" height="330" fill="#5b6872" />
                        <rect x="0" y="100" width="1440" height="400" fill="url(#cardboardLines)" />
                      </g>

                      <g filter="url(#paperLayerShadow)">
                        <rect x="565" y="395" width="115" height="245" fill="#5e686d" />
                        <rect x="582" y="422" width="22" height="28" fill="#363d40" />
                        <rect x="620" y="422" width="22" height="28" fill="#e6bd6c" opacity="0.68" />
                        <rect x="772" y="405" width="108" height="235" fill="#7b604c" />
                        <rect x="826" y="430" width="20" height="28" fill="#e4b765" opacity="0.64" />
                      </g>

                      <g filter="url(#deepLayerShadow)">
                        <rect x="315" y="328" width="258" height="312" fill="#ad7f3f" />
                        <rect x="307" y="315" width="274" height="20" fill="#c2995d" />
                        {[342, 412, 488].map((wx, idx) => (
                          <rect key={`ochre-win-${idx}`} x={wx} y="364" width="44" height="58" fill={idx === 1 ? '#eab85f' : '#3d3732'} stroke="#d9c39b" strokeWidth="4" />
                        ))}
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                          <polygon
                            key={`awn-${i}`}
                            points={`${320 + i * 24},456 ${344 + i * 24},456 ${339 + i * 24},498 ${312 + i * 24},498`}
                            fill={i % 2 === 0 ? '#963f2f' : '#dbd0b8'}
                          />
                        ))}
                        <rect x="338" y="516" width="110" height="72" fill="#4f3820" />
                        <rect x="345" y="522" width="96" height="60" fill="#d9ad5b" opacity="0.68" />
                        <rect x="468" y="512" width="56" height="122" fill="#5c3e24" />
                      </g>

                      <g filter="url(#deepLayerShadow)">
                        <rect x="42" y="218" width="290" height="422" fill="#924a36" />
                        <rect x="42" y="218" width="290" height="422" fill="url(#brickPattern)" />
                        <rect x="30" y="198" width="314" height="22" fill="#b8a68c" />
                        {[256, 368].map((wy, r) =>
                          [76, 160, 244].map((wx, c) => (
                            <rect key={`left-brick-${r}-${c}`} x={wx} y={wy} width="46" height="68" fill={r === 1 && c === 2 ? '#e0b15b' : '#373b38'} stroke="#c4b59e" strokeWidth="4" />
                          ))
                        )}
                        <rect x="148" y="492" width="76" height="146" fill="#5c3b26" />
                      </g>

                      <g filter="url(#deepLayerShadow)">
                        <rect x="868" y="205" width="265" height="435" fill="#426149" />
                        <rect x="856" y="186" width="289" height="22" fill="#b8aa8f" />
                        {[246, 358].map((wy, r) =>
                          [904, 986, 1068].map((wx, c) => (
                            <rect key={`green-win-${r}-${c}`} x={wx} y={wy} width="40" height="64" fill={r === 0 && c === 0 ? '#e3ba64' : '#313834'} stroke="#cfc4ac" strokeWidth="4" />
                          ))
                        )}
                        <rect x="920" y="510" width="60" height="128" fill="#523624" />
                        <rect x="1008" y="514" width="90" height="72" fill="#2e4033" />
                      </g>

                      <g filter="url(#deepLayerShadow)">
                        <rect x="1115" y="232" width="286" height="408" fill="#98513c" />
                        <rect x="1115" y="232" width="286" height="408" fill="url(#brickPattern)" />
                        <rect x="1105" y="212" width="308" height="22" fill="#bfaf96" />
                        {[268, 376].map((wy, r) =>
                          [1146, 1230, 1314].map((wx, c) => (
                            <rect key={`right-brick-${r}-${c}`} x={wx} y={wy} width="44" height="64" fill={r === 1 && c === 1 ? '#e2b762' : '#353837'} stroke="#c2b49d" strokeWidth="4" />
                          ))
                        )}
                        <rect x="1220" y="498" width="68" height="138" fill="#573723" />
                      </g>

                      {[
                        { x: 112, yBase: 632, scale: 1.0 },
                        { x: 618, yBase: 610, scale: 0.6 },
                        { x: 832, yBase: 610, scale: 0.6 },
                        { x: 1328, yBase: 632, scale: 1.0 },
                      ].map((lamp, idx) => (
                        <g key={`lamp-${idx}`} transform={`translate(${lamp.x}, ${lamp.yBase}) scale(${lamp.scale})`}>
                          <rect x="-8" y="-18" width="16" height="20" fill="#2b2623" />
                          <rect x="-4" y="-210" width="8" height="196" fill="#35302c" />
                          <polygon points="-14,-250 14,-250 10,-212 -10,-212" fill="#efc66b" stroke="#28221e" strokeWidth="3" />
                          <polygon points="-18,-250 0,-266 18,-250" fill="#28221e" />
                          <circle cx="0" cy="-232" r="54" fill="url(#lampHalo)" className="animate-lamp-glow" />
                        </g>
                      ))}
                    </svg>
                  )}
                </div>

                {/* Area 1 Lower Ground Plane: Perspective city street & converging sidewalks filling the lower half */}
                <div className="absolute inset-x-0 top-[47%] bottom-0 overflow-hidden">
                  <svg
                    viewBox="0 0 1440 440"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                  >
                    <defs>
                      <linearGradient id="asphaltGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#72767e" />
                        <stop offset="45%" stopColor="#60656c" />
                        <stop offset="100%" stopColor="#4c5057" />
                      </linearGradient>
                      <linearGradient id="sidewalkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#b0a99b" />
                        <stop offset="55%" stopColor="#9a9385" />
                        <stop offset="100%" stopColor="#827c70" />
                      </linearGradient>
                      <linearGradient id="streetHorizonShade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1c1510" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#1c1510" stopOpacity="0" />
                      </linearGradient>
                      <radialGradient id="streetLampPool" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fae08a" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#fae08a" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Base asphalt street */}
                    <rect x="0" y="0" width="1440" height="440" fill="url(#asphaltGrad)" />

                    {/* Perspective raised stone sidewalks (VP = 720, -140) */}
                    {/* Left curb top x=575 -> bottom x=125; Right curb top x=865 -> bottom x=1315 */}
                    <polygon points="0,0 575,0 125,440 0,440" fill="url(#sidewalkGrad)" />
                    <polygon points="865,0 1440,0 1440,440 1315,440" fill="url(#sidewalkGrad)" />

                    {/* Curb thickness bevel along road edge */}
                    <polygon points="575,0 590,0 156,440 125,440" fill="#5e5a52" />
                    <polygon points="850,0 865,0 1315,440 1284,440" fill="#5e5a52" />

                    {/* Sidewalk joint seams in perspective */}
                    {[34, 78, 134, 206, 294, 394].map((sy, i) => {
                      const t = (sy + 140) / 140;
                      const leftCurbX = 720 - 145 * t;
                      const rightCurbX = 720 + 145 * t;
                      return (
                        <g key={`swseam-${i}`} stroke="#5e584e" strokeWidth={1.6 + i * 0.2} opacity="0.48">
                          <line x1="0" y1={sy} x2={leftCurbX} y2={sy} />
                          <line x1={rightCurbX} y1={sy} x2="1440" y2={sy} />
                        </g>
                      );
                    })}

                    {/* Perspective crosswalk bars receding toward alley */}
                    {[0, 1, 2, 3, 4].map((i) => {
                      const topX = 610 + i * 48;
                      const botX = 594 + i * 56;
                      return (
                        <polygon
                          key={`pcw-${i}`}
                          points={`${topX},14 ${topX + 26},14 ${botX + 34},50 ${botX},50`}
                          fill="#dfd7c6"
                          opacity="0.60"
                        />
                      );
                    })}

                    {/* Dashed road centerline widening in perspective */}
                    {[
                      { y1: 76, y2: 108, w1: 6, w2: 9 },
                      { y1: 158, y2: 208, w1: 11, w2: 15 },
                      { y1: 276, y2: 350, w1: 17, w2: 22 },
                    ].map((d, i) => (
                      <polygon
                        key={`dash-${i}`}
                        points={`${720 - d.w1},${d.y1} ${720 + d.w1},${d.y1} ${720 + d.w2},${d.y2} ${720 - d.w2},${d.y2}`}
                        fill="#dad0ba"
                        opacity="0.38"
                      />
                    ))}

                    {/* Left curb storm drain in perspective */}
                    <polygon points="295,190 342,190 318,224 270,224" fill="#323539" opacity="0.72" />

                    {/* Soft lamp glow pools & horizon depth shadow */}
                    <ellipse cx="220" cy="90" rx="180" ry="48" fill="url(#streetLampPool)" />
                    <ellipse cx="1220" cy="90" rx="180" ry="48" fill="url(#streetLampPool)" />
                    <rect x="0" y="0" width="1440" height="46" fill="url(#streetHorizonShade)" />
                  </svg>
                </div>
              </>
            )}
          </div>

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
                className="animate-mote absolute rounded-full bg-[#fae2a5]/55"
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
              backgroundColor: dimBackdrop ? 'rgba(20, 14, 10, 0.45)' : MOOD_OVERLAY[mood],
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
