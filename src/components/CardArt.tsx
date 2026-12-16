import React from 'react';
import {
  Bookmark,
  Coins,
  Crosshair,
  Flame,
  Hammer,
  Lamp,
  Scissors,
  Shield,
  Sparkles,
  Stamp,
  Swords,
  Wind,
} from 'lucide-react';
import { ElementType, EnemyArtId, HeroDefinition, UpgradeSticker } from '../game/types';

export const ElementIcon: React.FC<{ element: ElementType; className?: string }> = ({
  element,
  className = 'w-4 h-4',
}) => {
  if (element === 'FIRE') return <Flame className={className} strokeWidth={2.3} />;
  if (element === 'SLASH') return <Swords className={className} strokeWidth={2.3} />;
  return <Crosshair className={className} strokeWidth={2.3} />;
};

export const StickerIcon: React.FC<{ icon: UpgradeSticker['icon']; className?: string }> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'flame':
      return <Flame className={className} />;
    case 'scissors':
      return <Scissors className={className} />;
    case 'needle':
      return <Crosshair className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'lantern':
      return <Lamp className={className} />;
    case 'stamp':
      return <Stamp className={className} />;
    case 'whistle':
      return <Wind className={className} />;
    case 'coin':
      return <Coins className={className} />;
    case 'bookmark':
      return <Bookmark className={className} />;
    case 'knuckles':
      return <Hammer className={className} />;
    case 'armor':
      return <Shield className={className} />;
    case 'star':
    default:
      return <Sparkles className={className} />;
  }
};

export const HeroPortrait: React.FC<{ heroId: HeroDefinition['id']; className?: string }> = ({
  heroId,
  className = 'w-full h-full',
}) => {
  if (heroId === 'mina') {
    // Alley Mage with lantern-staff, cloak & quiver echoing the reference heroine
    return (
      <svg viewBox="0 0 180 220" className={className} aria-label="Mina Vance portrait">
        {/* Soft gouache backdrop wash */}
        <rect width="180" height="220" fill="#efe3ca" />
        <circle cx="90" cy="108" r="70" fill="#d8e3e8" opacity="0.85" />
        <path d="M22 195 Q90 170 158 195 L158 220 L22 220 Z" fill="#dfd0b2" />
        {/* Quiver peeking behind shoulder */}
        <g transform="rotate(-24 62 96)">
          <rect x="44" y="64" width="16" height="58" rx="3" fill="#8b5a3c" stroke="#2c2119" strokeWidth="2.5" />
          <line x1="48" y1="50" x2="48" y2="66" stroke="#2c2119" strokeWidth="2.2" />
          <line x1="55" y1="52" x2="55" y2="66" stroke="#2c2119" strokeWidth="2.2" />
          <polygon points="48,46 44,54 52,54" fill="#d9c6a3" stroke="#2c2119" strokeWidth="1.4" />
        </g>
        {/* Flowing slate-blue cloak */}
        <path
          d="M54 96 Q34 140 30 188 L74 178 L112 186 L124 128 L108 94 Z"
          fill="#4a7b97"
          stroke="#2c2119"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M54 114 Q45 148 44 182" stroke="#7ea8be" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        {/* Boots & legs */}
        <path d="M74 166 L70 202 L84 202 L86 168 Z" fill="#5e4332" stroke="#2c2119" strokeWidth="2.5" />
        <path d="M96 166 L96 202 L110 202 L106 166 Z" fill="#5e4332" stroke="#2c2119" strokeWidth="2.5" />
        {/* Tunic & leather belt */}
        <path
          d="M66 96 L112 96 L118 168 L60 168 Z"
          fill="#d9c9aa"
          stroke="#2c2119"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M68 102 L110 102 L112 136 L66 136 Z" fill="#5a8ca6" stroke="#2c2119" strokeWidth="2.2" />
        <rect x="64" y="132" width="50" height="10" rx="2" fill="#7c4e32" stroke="#2c2119" strokeWidth="2.2" />
        <rect x="83" y="130" width="12" height="14" rx="2" fill="#e5b85c" stroke="#2c2119" strokeWidth="2" />
        {/* Scarf */}
        <path d="M68 90 Q90 106 112 90 L108 102 Q90 112 72 102 Z" fill="#c95b42" stroke="#2c2119" strokeWidth="2.4" />
        {/* Head & warm hair */}
        <path
          d="M58 64 Q58 32 90 32 Q122 32 122 66 L124 92 Q112 88 104 94 L72 94 Q64 88 54 90 Z"
          fill="#6e4b35"
          stroke="#2c2119"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <ellipse cx="90" cy="68" rx="22" ry="23" fill="#f2cbb0" stroke="#2c2119" strokeWidth="2.5" />
        {/* Bangs */}
        <path
          d="M66 64 Q76 46 88 58 Q98 44 114 64 Q108 38 90 38 Q70 38 66 64 Z"
          fill="#7c553c"
          stroke="#2c2119"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Eyes & determined expression */}
        <circle cx="82" cy="70" r="3" fill="#2c2119" />
        <circle cx="99" cy="70" r="3" fill="#2c2119" />
        <circle cx="83" cy="69" r="1" fill="#fff" />
        <circle cx="100" cy="69" r="1" fill="#fff" />
        <path d="M84 80 Q91 84 96 80" fill="none" stroke="#8a5244" strokeWidth="2" strokeLinecap="round" />
        {/* Wooden lantern staff with glowing crystal tip */}
        <line x1="138" y1="68" x2="132" y2="206" stroke="#6c4529" strokeWidth="6.5" strokeLinecap="round" />
        <line x1="138" y1="68" x2="132" y2="206" stroke="#2c2119" strokeWidth="2" strokeLinecap="round" />
        <path
          d="M126 68 Q138 78 150 68 Q154 50 138 30 Q122 50 126 68 Z"
          fill="#a9ddf2"
          stroke="#2c2119"
          strokeWidth="2.4"
        />
        <path d="M138 38 L143 58 L138 65 L133 58 Z" fill="#fff8de" opacity="0.9" />
        {/* Hand gripping staff */}
        <circle cx="134" cy="126" r="7.5" fill="#f2cbb0" stroke="#2c2119" strokeWidth="2.3" />
        <path d="M108 108 L130 124" stroke="#4a7b97" strokeWidth="10" strokeLinecap="round" />
        <path d="M108 108 L130 124" stroke="#2c2119" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (heroId === 'cole') {
    // Rooftop Runner with crimson scarf, dual paper-edge daggers & trench coat
    return (
      <svg viewBox="0 0 180 220" className={className} aria-label="Cole Reyes portrait">
        <rect width="180" height="220" fill="#efe3ca" />
        <circle cx="90" cy="106" r="68" fill="#ecd5cd" opacity="0.9" />
        <path d="M22 196 Q90 172 158 196 L158 220 L22 220 Z" fill="#dccbb0" />
        {/* Dramatic windswept crimson scarf */}
        <path
          d="M70 86 Q40 90 18 118 Q44 114 66 112 L52 136 Q78 124 96 106 Z"
          fill="#b83b32"
          stroke="#2a1f18"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Legs in crouched dash stance */}
        <path d="M72 156 L50 202 L68 202 L86 164 Z" fill="#3a3d40" stroke="#2a1f18" strokeWidth="2.5" />
        <path d="M98 156 L116 202 L134 202 L112 156 Z" fill="#3a3d40" stroke="#2a1f18" strokeWidth="2.5" />
        {/* Cropped dark trench jacket */}
        <path
          d="M58 94 L118 92 L124 158 L62 158 Z"
          fill="#4a4e52"
          stroke="#2a1f18"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <polygon points="82,94 98,94 102,158 78,158" fill="#dfd2b8" stroke="#2a1f18" strokeWidth="2" />
        <path d="M62 132 L122 132" stroke="#b83b32" strokeWidth="7" />
        {/* Scarf wrap */}
        <rect x="66" y="84" width="48" height="16" rx="5" fill="#b83b32" stroke="#2a1f18" strokeWidth="2.4" />
        {/* Head & spiky dark hair */}
        <ellipse cx="92" cy="64" rx="21" ry="22" fill="#e8bfa0" stroke="#2a1f18" strokeWidth="2.5" />
        <path
          d="M66 64 L60 46 L76 48 L84 28 L96 42 L114 34 L110 52 L122 56 L110 68 Q98 48 80 54 Z"
          fill="#2d2624"
          stroke="#2a1f18"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Confident eyes & grin */}
        <line x1="79" y1="62" x2="88" y2="65" stroke="#2a1f18" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="106" y1="62" x2="97" y2="65" stroke="#2a1f18" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="84" cy="69" r="2.6" fill="#2a1f18" />
        <circle cx="101" cy="69" r="2.6" fill="#2a1f18" />
        <path d="M86 78 Q94 82 100 76" fill="none" stroke="#6c3a2f" strokeWidth="2.2" strokeLinecap="round" />
        {/* Left raised throwing dart / blade */}
        <polygon points="34,116 62,130 56,140 28,124" fill="#d9e4eb" stroke="#2a1f18" strokeWidth="2.2" />
        <circle cx="58" cy="132" r="7" fill="#e8bfa0" stroke="#2a1f18" strokeWidth="2.2" />
        {/* Right crimson-edged blade */}
        <polygon points="154,84 128,128 138,136 160,90" fill="#e7eff4" stroke="#2a1f18" strokeWidth="2.4" />
        <line x1="133" y1="132" x2="156" y2="88" stroke="#b83b32" strokeWidth="2.4" />
        <circle cx="128" cy="132" r="7.5" fill="#e8bfa0" stroke="#2a1f18" strokeWidth="2.2" />
      </svg>
    );
  }

  // Bram Mercer — Iron Watch sentinel with forest green coat & glowing street-lantern hammer
  return (
    <svg viewBox="0 0 180 220" className={className} aria-label="Bram Mercer portrait">
      <rect width="180" height="220" fill="#efe3ca" />
      <circle cx="90" cy="108" r="68" fill="#d5e0d4" opacity="0.92" />
      <path d="M20 198 Q90 174 160 198 L160 220 L20 220 Z" fill="#d8cbb0" />
      {/* Heavy watchman boots */}
      <rect x="60" y="164" width="24" height="38" rx="4" fill="#463226" stroke="#261c15" strokeWidth="2.6" />
      <rect x="96" y="164" width="24" height="38" rx="4" fill="#463226" stroke="#261c15" strokeWidth="2.6" />
      {/* Broad forest-green greatcoat */}
      <path
        d="M44 92 L134 92 L140 172 L40 172 Z"
        fill="#496b50"
        stroke="#261c15"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <rect x="44" y="130" width="92" height="12" fill="#6b442b" stroke="#261c15" strokeWidth="2.3" />
      <rect x="82" y="128" width="16" height="16" rx="2" fill="#e6b655" stroke="#261c15" strokeWidth="2.2" />
      {/* Brass shoulder pauldrons */}
      <path d="M36 96 Q54 78 72 94 L68 112 L38 112 Z" fill="#9c7e4e" stroke="#261c15" strokeWidth="2.4" />
      <path d="M108 94 Q126 78 144 96 L142 112 L112 112 Z" fill="#9c7e4e" stroke="#261c15" strokeWidth="2.4" />
      {/* Warm ochre muffler */}
      <path d="M62 82 Q90 98 118 82 L114 98 Q90 110 66 98 Z" fill="#c38c46" stroke="#261c15" strokeWidth="2.4" />
      {/* Head, beard & flat watch cap */}
      <ellipse cx="90" cy="64" rx="22" ry="22" fill="#dfb18e" stroke="#261c15" strokeWidth="2.5" />
      <path
        d="M68 68 Q70 88 90 90 Q110 88 112 68 Q102 74 90 74 Q78 74 68 68 Z"
        fill="#593f2e"
        stroke="#261c15"
        strokeWidth="2.2"
      />
      <circle cx="82" cy="60" r="2.8" fill="#261c15" />
      <circle cx="98" cy="60" r="2.8" fill="#261c15" />
      <path d="M64 46 Q90 30 116 46 L112 54 L68 54 Z" fill="#3a4c3e" stroke="#261c15" strokeWidth="2.4" />
      <rect x="64" y="48" width="52" height="7" fill="#c38c46" stroke="#261c15" strokeWidth="1.8" />
      {/* Heavy iron lantern hammer */}
      <line x1="142" y1="62" x2="128" y2="196" stroke="#5b3d28" strokeWidth="8" strokeLinecap="round" />
      <line x1="142" y1="62" x2="128" y2="196" stroke="#261c15" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="116" y="44" width="52" height="32" rx="4" fill="#4f5457" stroke="#261c15" strokeWidth="2.6" />
      <rect x="130" y="50" width="24" height="20" rx="2" fill="#f7cf73" stroke="#261c15" strokeWidth="2" />
      <circle cx="134" cy="126" r="9" fill="#dfb18e" stroke="#261c15" strokeWidth="2.4" />
    </svg>
  );
};

export const EnemyIllustration: React.FC<{ artId: EnemyArtId; className?: string }> = ({
  artId,
  className = 'w-full h-full',
}) => {
  switch (artId) {
    case 'alley_imp':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Alley Imp">
          <rect width="180" height="200" fill="none" />
          {/* Purple shadow tendrils */}
          <path d="M26 142 Q12 96 42 74" fill="none" stroke="#4f2961" strokeWidth="5" strokeLinecap="round" />
          <path d="M154 146 Q168 92 136 68" fill="none" stroke="#4f2961" strokeWidth="5" strokeLinecap="round" />
          <path d="M36 176 Q14 156 32 130" fill="none" stroke="#6f3a84" strokeWidth="3.5" strokeLinecap="round" />
          {/* Jagged shadow body */}
          <path
            d="M44 186 L62 146 L48 110 L26 88 L56 88 L64 62 L52 34 L76 48 L92 26 L106 50 L132 34 L120 66 L134 90 L156 84 L134 114 L122 146 L138 186 L104 166 L90 188 L76 164 Z"
            fill="#23192b"
            stroke="#59336d"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Inner glowing highlights */}
          <path d="M64 110 Q90 132 118 110 L108 150 L74 150 Z" fill="#3a2347" />
          {/* Wicked eyes & jagged grin */}
          <polygon points="66,76 84,82 72,92" fill="#e979ff" />
          <polygon points="116,76 98,82 110,92" fill="#e979ff" />
          <path
            d="M66 106 L74 114 L82 106 L90 116 L98 106 L106 114 L114 106"
            fill="none"
            stroke="#f3d4ff"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'tin_hound':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Tin Hound">
          {/* Smoke puffs */}
          <circle cx="48" cy="164" r="18" fill="#5e4b66" opacity="0.25" />
          <circle cx="132" cy="168" r="14" fill="#5e4b66" opacity="0.2" />
          {/* Shadow hound body */}
          <path
            d="M28 168 L48 112 L78 86 L112 72 L126 42 L134 68 L152 60 L142 86 L158 102 L132 116 L124 148 L142 178 L120 178 L108 148 L78 148 L62 180 L40 180 L52 146 Z"
            fill="#281d30"
            stroke="#6e4a7f"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Corrugated collar spikes */}
          <polygon points="94,76 114,96 102,102 84,82" fill="#a8553a" stroke="#221512" strokeWidth="2" />
          {/* Glowing furnace eyes & teeth */}
          <polygon points="118,80 136,78 128,89" fill="#ff9e4a" />
          <path d="M126 104 L152 98 L138 112 Z" fill="#ffd9a6" />
          {/* Tail spark */}
          <path d="M32 126 Q14 102 36 86" fill="none" stroke="#c96535" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'cinder_moth':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Soot Moth">
          {/* Layered paper moth wings */}
          <path
            d="M90 88 Q36 28 14 78 Q22 134 78 122 Z"
            fill="#34263b"
            stroke="#7b528c"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M90 88 Q144 28 166 78 Q158 134 102 122 Z"
            fill="#34263b"
            stroke="#7b528c"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M88 112 Q42 128 36 168 Q68 178 88 136 Z" fill="#231a29" stroke="#623f72" strokeWidth="2.4" />
          <path d="M92 112 Q138 128 144 168 Q112 178 92 136 Z" fill="#231a29" stroke="#623f72" strokeWidth="2.4" />
          {/* Eyespots on wings */}
          <circle cx="50" cy="84" r="14" fill="#d97b38" stroke="#1e1320" strokeWidth="2.2" />
          <circle cx="50" cy="84" r="6" fill="#1e1320" />
          <circle cx="130" cy="84" r="14" fill="#d97b38" stroke="#1e1320" strokeWidth="2.2" />
          <circle cx="130" cy="84" r="6" fill="#1e1320" />
          {/* Body & antennae */}
          <ellipse cx="90" cy="108" rx="14" ry="38" fill="#1e1522" stroke="#9e74b0" strokeWidth="2" />
          <circle cx="84" cy="78" r="3" fill="#ffe184" />
          <circle cx="96" cy="78" r="3" fill="#ffe184" />
          <path d="M82 68 Q68 42 54 44" fill="none" stroke="#3b2644" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M98 68 Q112 42 126 44" fill="none" stroke="#3b2644" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'slate_stalker':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Slate Stalker">
          {/* Cloaked tall shadow figure */}
          <path
            d="M90 22 L120 44 L134 102 L154 148 L128 186 L92 174 L54 186 L28 148 L48 102 L62 44 Z"
            fill="#23222d"
            stroke="#595a6e"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M56 76 L26 116 L60 120" fill="#2e2d3b" stroke="#6c6e85" strokeWidth="2.4" />
          <path d="M124 76 L154 116 L120 120" fill="#2e2d3b" stroke="#6c6e85" strokeWidth="2.4" />
          {/* Mask face */}
          <polygon points="72,56 108,56 102,94 90,104 78,94" fill="#d8d2c6" stroke="#231c24" strokeWidth="2.5" />
          <line x1="78" y1="70" x2="88" y2="74" stroke="#b83b32" strokeWidth="4" strokeLinecap="round" />
          <line x1="102" y1="70" x2="92" y2="74" stroke="#b83b32" strokeWidth="4" strokeLinecap="round" />
          <line x1="90" y1="82" x2="90" y2="96" stroke="#231c24" strokeWidth="2.5" />
          {/* Jagged brick blade */}
          <polygon points="148,88 164,174 138,162 138,108" fill="#898c94" stroke="#201d24" strokeWidth="2.4" />
        </svg>
      );

    case 'gutter_brute':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Gutter Brute">
          {/* Hulking cardboard-armored shadow brute */}
          <path
            d="M36 68 L62 42 L118 42 L146 68 L164 136 L142 184 L106 184 L102 152 L78 152 L74 184 L38 184 L18 134 Z"
            fill="#281d2c"
            stroke="#73455c"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Heavy sewer-grate shoulder plate */}
          <rect x="26" y="64" width="44" height="32" rx="4" fill="#5e5954" stroke="#1e1714" strokeWidth="2.6" />
          <line x1="36" y1="64" x2="36" y2="96" stroke="#2a2422" strokeWidth="3" />
          <line x1="50" y1="64" x2="50" y2="96" stroke="#2a2422" strokeWidth="3" />
          <rect x="110" y="64" width="44" height="32" rx="4" fill="#5e5954" stroke="#1e1714" strokeWidth="2.6" />
          {/* Glowing maw & eyes */}
          <polygon points="68,66 86,74 72,82" fill="#ff7648" />
          <polygon points="112,66 94,74 108,82" fill="#ff7648" />
          <rect x="64" y="92" width="52" height="16" rx="3" fill="#ffba6b" stroke="#221512" strokeWidth="2" />
          <path d="M74 92 V108 M86 92 V108 M98 92 V108 M108 92 V108" stroke="#221512" strokeWidth="2.5" />
          {/* Club */}
          <polygon points="146,96 172,172 146,180 132,106" fill="#6b4430" stroke="#1e140e" strokeWidth="2.5" />
        </svg>
      );

    case 'neon_phantom':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Lamp Phantom">
          {/* Broken streetlamp halo */}
          <circle cx="90" cy="64" r="42" fill="#f7ce6c" opacity="0.24" />
          <path
            d="M90 22 L126 52 L114 96 L152 126 L124 148 L138 188 L90 162 L44 188 L56 148 L28 126 L66 96 L54 52 Z"
            fill="#1f1a2d"
            stroke="#9a64c2"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Cracked lantern head */}
          <polygon points="68,42 112,42 104,88 76,88" fill="#f6c96c" stroke="#221a2a" strokeWidth="2.8" />
          <line x1="90" y1="42" x2="90" y2="88" stroke="#221a2a" strokeWidth="3" />
          <path d="M76 58 L86 64 L78 72" fill="#221a2a" />
          <path d="M104 58 L94 64 L102 72" fill="#221a2a" />
          <polygon points="60,42 90,18 120,42" fill="#2b2236" stroke="#221a2a" strokeWidth="2.5" />
        </svg>
      );

    case 'lampblack_sovereign':
    default:
      return (
        <svg viewBox="0 0 200 220" className={className} aria-label="Lampblack Sovereign">
          {/* Regal ink halo */}
          <circle cx="100" cy="86" r="66" fill="#5e293c" opacity="0.32" />
          <polygon
            points="100,12 114,42 146,24 134,58 172,56 144,82 174,108 136,112 152,148 118,136 100,174 82,136 48,148 64,112 26,108 56,82 28,56 66,58 54,24 86,42"
            fill="#8b3b4c"
            opacity="0.35"
          />
          {/* Majestic tattered coat */}
          <path
            d="M42 198 L56 106 L26 84 L74 72 L100 32 L126 72 L174 84 L144 106 L158 198 L122 182 L100 206 L78 182 Z"
            fill="#191322"
            stroke="#b84a68"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Gold-foil crown */}
          <polygon
            points="66,58 76,22 92,46 100,16 108,46 124,22 134,58"
            fill="#e5b95c"
            stroke="#241812"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Fierce glowing eyes & mask */}
          <polygon points="74,78 96,86 78,94" fill="#ffcf6b" />
          <polygon points="126,78 104,86 122,94" fill="#ffcf6b" />
          <path
            d="M72 114 L84 126 L94 114 L100 128 L106 114 L116 126 L128 114"
            fill="none"
            stroke="#f58fa8"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Twin paper scythe blades */}
          <path
            d="M16 124 Q24 62 66 56 Q34 86 38 148 Z"
            fill="#d9c6d6"
            stroke="#261a26"
            strokeWidth="2.5"
          />
          <path
            d="M184 124 Q176 62 134 56 Q166 86 162 148 Z"
            fill="#d9c6d6"
            stroke="#261a26"
            strokeWidth="2.5"
          />
        </svg>
      );
  }
};
