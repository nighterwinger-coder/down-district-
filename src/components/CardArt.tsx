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
  Snowflake,
  Sparkles,
  Stamp,
  Swords,
  Wind,
  Zap,
} from 'lucide-react';
import heroMinaArt from '../assets/images/hero_mina_1797407605402.jpg';
import heroColeArt from '../assets/images/hero_cole_1797477012692.jpg';
import heroBramArt from '../assets/images/hero_bram_1797477010724.jpg';
import enemyAlleyImpArt from '../assets/images/enemy_alley_imp_1797407605230.jpg';
import enemyTinHoundArt from '../assets/images/enemy_tin_hound_1797477012418.jpg';
import enemySootMothArt from '../assets/images/enemy_soot_moth_1797477011064.jpg';
import enemyGutterBruteArt from '../assets/images/enemy_gutter_brute_1797477012787.jpg';
import enemyLampblackSovereignArt from '../assets/images/enemy_lampblack_sovereign_1797477012870.jpg';
import { ElementType, EnemyArtId, HeroDefinition, UpgradeSticker } from '../game/types';
import {
  getCustomEnemyImage,
  getCustomHeroImage,
  useWorkshopState,
} from '../game/workshop';

export const HERO_ART_SRC: Partial<Record<HeroDefinition['id'], { src: string; alt: string }>> = {
  mina: { src: heroMinaArt, alt: 'Mina Vance' },
  cole: { src: heroColeArt, alt: 'Cole Reyes' },
  bram: { src: heroBramArt, alt: 'Bram Mercer' },
};

export const ENEMY_RASTER_ART: Partial<Record<EnemyArtId, { src: string; alt: string }>> = {
  alley_imp: { src: enemyAlleyImpArt, alt: 'Alley Imp' },
  tin_hound: { src: enemyTinHoundArt, alt: 'Tin Hound' },
  cinder_moth: { src: enemySootMothArt, alt: 'Soot Moth' },
  gutter_brute: { src: enemyGutterBruteArt, alt: 'Gutter Brute' },
  lampblack_sovereign: { src: enemyLampblackSovereignArt, alt: 'Lampblack Sovereign' },
};

export function getEffectiveHeroArtSrc(heroId: HeroDefinition['id']): string | undefined {
  return getCustomHeroImage(heroId)?.dataUrl ?? HERO_ART_SRC[heroId]?.src;
}

export function getEffectiveEnemyArtSrc(artId: EnemyArtId): string | undefined {
  return getCustomEnemyImage(artId)?.dataUrl ?? ENEMY_RASTER_ART[artId]?.src;
}

export function hasRasterEnemyArt(artId: EnemyArtId): boolean {
  return Boolean(getCustomEnemyImage(artId) || ENEMY_RASTER_ART[artId]);
}

export const ElementIcon: React.FC<{ element: ElementType; className?: string }> = ({
  element,
  className = 'w-4 h-4',
}) => {
  if (element === 'FIRE') return <Flame className={className} strokeWidth={2.3} />;
  if (element === 'SLASH') return <Swords className={className} strokeWidth={2.3} />;
  if (element === 'ICE') return <Snowflake className={className} strokeWidth={2.3} />;
  if (element === 'LIGHTNING') return <Zap className={className} strokeWidth={2.3} />;
  if (element === 'WIND') return <Wind className={className} strokeWidth={2.3} />;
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

export const HeroPortrait: React.FC<{
  heroId: HeroDefinition['id'];
  className?: string;
  fit?: 'cover' | 'contain';
}> = ({
  heroId,
  className = 'w-full h-full',
  fit = 'cover',
}) => {
  useWorkshopState();
  const customArt = getCustomHeroImage(heroId);
  const art = HERO_ART_SRC[heroId];
  const resolvedSrc = customArt?.dataUrl ?? art?.src;
  if (resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={art?.alt ?? heroId}
        referrerPolicy="no-referrer"
        draggable={false}
        className={`${className} select-none ${
          fit === 'contain' ? 'object-contain object-center bg-[#f4ebd3]' : 'object-cover object-top'
        }`}
      />
    );
  }

  if (heroId === 'pyromancer') {
    return (
      <svg
        viewBox="0 0 180 220"
        preserveAspectRatio={fit === 'cover' ? 'xMidYMin slice' : 'xMidYMid meet'}
        className={`${className} select-none bg-[#f4ebd3]`}
        aria-label="Pyromancer"
      >
        <circle cx="90" cy="88" r="64" fill="#f7cbb5" opacity="0.55" />
        {/* Ember torch flame behind shoulder */}
        <path d="M134 94 Q158 58 140 24 Q124 44 126 66 Q116 54 114 78 Q114 100 134 102 Z" fill="#e87431" stroke="#2a1f18" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M134 92 Q144 70 136 50 Q128 68 128 84 Z" fill="#ffd970" />
        {/* Brass torch staff */}
        <line x1="134" y1="98" x2="144" y2="212" stroke="#593524" strokeWidth="6" strokeLinecap="round" />
        <rect x="126" y="92" width="16" height="12" rx="2" fill="#d49e42" stroke="#2a1f18" strokeWidth="2.2" />
        {/* Crimson-charcoal trenchcoat */}
        <path d="M44 214 L58 118 L122 118 L136 214 Z" fill="#9c2d17" stroke="#2a1f18" strokeWidth="2.8" strokeLinejoin="round" />
        <polygon points="74,118 106,118 100,210 80,210" fill="#3a2c2b" stroke="#2a1f18" strokeWidth="2.2" />
        {/* Flame scarf & collar */}
        <path d="M56 116 Q90 136 124 116 L116 102 Q90 112 64 102 Z" fill="#e38136" stroke="#2a1f18" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M44 134 Q32 154 52 162 L66 124 Z" fill="#c95a33" stroke="#2a1f18" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Hood & face */}
        <path d="M54 88 Q54 34 90 30 Q126 34 126 88 L114 106 L66 106 Z" fill="#702318" stroke="#2a1f18" strokeWidth="2.8" strokeLinejoin="round" />
        <ellipse cx="90" cy="76" rx="22" ry="24" fill="#f3dcc2" stroke="#2a1f18" strokeWidth="2.4" />
        {/* Brass cinder goggles */}
        <rect x="68" y="64" width="20" height="14" rx="5" fill="#f7c85c" stroke="#2a1f18" strokeWidth="2.4" />
        <rect x="92" y="64" width="20" height="14" rx="5" fill="#f7c85c" stroke="#2a1f18" strokeWidth="2.4" />
        <line x1="88" y1="71" x2="92" y2="71" stroke="#2a1f18" strokeWidth="2.6" />
        <circle cx="78" cy="71" r="3" fill="#b83b32" />
        <circle cx="102" cy="71" r="3" fill="#b83b32" />
        {/* Smirk */}
        <path d="M82 90 Q90 95 98 89" fill="none" stroke="#2a1f18" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (heroId === 'frostwarden') {
    return (
      <svg
        viewBox="0 0 180 220"
        preserveAspectRatio={fit === 'cover' ? 'xMidYMin slice' : 'xMidYMid meet'}
        className={`${className} select-none bg-[#f4ebd3]`}
        aria-label="Frostwarden"
      >
        <circle cx="90" cy="88" r="64" fill="#cbe8f8" opacity="0.7" />
        {/* Ice halberd polearm */}
        <line x1="142" y1="32" x2="146" y2="212" stroke="#364b5c" strokeWidth="5.5" strokeLinecap="round" />
        <polygon points="142,16 152,44 132,44" fill="#8fd3f7" stroke="#1b2d3b" strokeWidth="2.2" />
        <path d="M142 48 Q166 56 164 88 Q144 82 142 72 Z" fill="#b8e4fa" stroke="#1b2d3b" strokeWidth="2.4" strokeLinejoin="round" />
        {/* Heavy slate cloak & furred mantle */}
        <path d="M40 214 L52 114 L128 114 L140 214 Z" fill="#2d5673" stroke="#1b2d3b" strokeWidth="2.8" strokeLinejoin="round" />
        <rect x="74" y="122" width="32" height="86" fill="#467699" stroke="#1b2d3b" strokeWidth="2.2" />
        <path d="M46 118 Q68 96 90 104 Q112 96 134 118 Q112 134 90 128 Q68 134 46 118 Z" fill="#e6f2f8" stroke="#1b2d3b" strokeWidth="2.6" strokeLinejoin="round" />
        {/* Frosted buckler shield on left arm */}
        <path d="M24 132 L62 126 L64 166 L44 186 L24 168 Z" fill="#8cc4e3" stroke="#1b2d3b" strokeWidth="2.6" strokeLinejoin="round" />
        <polygon points="44,140 50,154 44,168 38,154" fill="#f2fbff" stroke="#1b2d3b" strokeWidth="1.6" />
        {/* Helm & visor */}
        <path d="M58 84 Q60 32 90 28 Q120 32 122 84 L112 104 L68 104 Z" fill="#3a607d" stroke="#1b2d3b" strokeWidth="2.8" strokeLinejoin="round" />
        <polygon points="62,48 48,22 72,38" fill="#bce6fc" stroke="#1b2d3b" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="118,48 132,22 108,38" fill="#bce6fc" stroke="#1b2d3b" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="90" cy="76" rx="20" ry="20" fill="#edd8c4" stroke="#1b2d3b" strokeWidth="2.2" />
        <path d="M72 70 L86 73 L74 77 Z" fill="#235c8a" />
        <path d="M108 70 L94 73 L106 77 Z" fill="#235c8a" />
        <circle cx="80" cy="73" r="2.2" fill="#aef0ff" />
        <circle cx="100" cy="73" r="2.2" fill="#aef0ff" />
        <line x1="82" y1="89" x2="98" y2="89" stroke="#1b2d3b" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 220"
      preserveAspectRatio={fit === 'cover' ? 'xMidYMin slice' : 'xMidYMid meet'}
      className={`${className} select-none bg-[#f4ebd3]`}
      aria-label="Marksman"
    >
      <circle cx="90" cy="88" r="64" fill="#dfd0ea" opacity="0.65" />
      {/* Plum sharpshooter cape & coat */}
      <path d="M36 214 L54 114 L126 114 L144 214 Z" fill="#4f3363" stroke="#22152b" strokeWidth="2.8" strokeLinejoin="round" />
      <polygon points="78,118 102,118 98,208 82,208" fill="#d9c6a3" stroke="#22152b" strokeWidth="2.2" />
      {/* Bandolier with gold-tipped bolts */}
      <path d="M60 120 L118 186" stroke="#75492b" strokeWidth="9" strokeLinecap="round" />
      <circle cx="76" cy="138" r="3.2" fill="#f4cb58" stroke="#22152b" strokeWidth="1.4" />
      <circle cx="89" cy="153" r="3.2" fill="#f4cb58" stroke="#22152b" strokeWidth="1.4" />
      <circle cx="102" cy="168" r="3.2" fill="#f4cb58" stroke="#22152b" strokeWidth="1.4" />
      {/* Compact paper crossbow */}
      <path d="M118 128 Q154 106 164 146" fill="none" stroke="#a66f38" strokeWidth="5.5" strokeLinecap="round" />
      <line x1="118" y1="128" x2="164" y2="146" stroke="#d8cdb8" strokeWidth="1.8" />
      <line x1="112" y1="146" x2="162" y2="116" stroke="#593822" strokeWidth="5" strokeLinecap="round" />
      <polygon points="164,115 154,114 159,124" fill="#e5b95c" stroke="#22152b" strokeWidth="1.5" />
      {/* Wide-brim hat / hood & brass monocle */}
      <path d="M60 98 L72 34 L108 34 L120 98 Z" fill="#3c264d" stroke="#22152b" strokeWidth="2.6" strokeLinejoin="round" />
      <ellipse cx="90" cy="56" rx="44" ry="10" fill="#5e3e75" stroke="#22152b" strokeWidth="2.6" />
      <ellipse cx="90" cy="80" rx="21" ry="22" fill="#f2d9c2" stroke="#22152b" strokeWidth="2.4" />
      {/* Mask scarf */}
      <path d="M69 86 Q90 96 111 86 L108 106 L72 106 Z" fill="#6b4682" stroke="#22152b" strokeWidth="2.2" />
      {/* Monocle scope + keen eye */}
      <circle cx="79" cy="74" r="2.8" fill="#22152b" />
      <circle cx="101" cy="74" r="8" fill="#f4cb58" stroke="#22152b" strokeWidth="2.4" />
      <circle cx="101" cy="74" r="4.5" fill="#9de0ff" stroke="#22152b" strokeWidth="1.4" />
      <circle cx="101" cy="74" r="1.8" fill="#22152b" />
    </svg>
  );
};

export const EnemyIllustration: React.FC<{ artId: EnemyArtId; className?: string }> = ({
  artId,
  className = 'w-full h-full',
}) => {
  useWorkshopState();
  const customArt = getCustomEnemyImage(artId);
  const raster = ENEMY_RASTER_ART[artId];
  const resolvedSrc = customArt?.dataUrl ?? raster?.src;
  if (resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={raster?.alt ?? artId}
        referrerPolicy="no-referrer"
        draggable={false}
        className={`${className} select-none object-contain object-center`}
      />
    );
  }

  switch (artId) {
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

    case 'dock_crab':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Rustback Crab">
          {/* Water splash rings */}
          <ellipse cx="90" cy="170" rx="64" ry="12" fill="#4f7c88" opacity="0.28" />
          {/* Jagged walking legs */}
          <path d="M52 132 L24 148 L18 172" fill="none" stroke="#5e3226" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M60 144 L34 162 L32 182" fill="none" stroke="#47241c" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M128 132 L156 148 L162 172" fill="none" stroke="#5e3226" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M120 144 L146 162 L148 182" fill="none" stroke="#47241c" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Heavy asymmetrical pincers */}
          <path d="M46 108 Q16 86 24 52 L48 68 L36 86 L56 84 Z" fill="#8f402e" stroke="#241614" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M134 108 Q164 82 158 46 L130 64 L144 84 L124 82 Z" fill="#9c4632" stroke="#241614" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Iron-plated rusted shell */}
          <path
            d="M42 126 Q42 74 90 66 Q138 74 138 126 Q116 154 90 156 Q64 154 42 126 Z"
            fill="#6e362b"
            stroke="#221614"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Barnacles & hull plates */}
          <path d="M58 92 Q90 78 122 92" fill="none" stroke="#a86844" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <circle cx="70" cy="84" r="5" fill="#c7b89c" stroke="#261b18" strokeWidth="1.8" />
          <circle cx="112" cy="88" r="6" fill="#c7b89c" stroke="#261b18" strokeWidth="1.8" />
          <circle cx="94" cy="76" r="4" fill="#d9cca8" stroke="#261b18" strokeWidth="1.5" />
          {/* Glowing dock-lantern eye stalks */}
          <line x1="76" y1="74" x2="72" y2="54" stroke="#2b1b18" strokeWidth="4" />
          <line x1="104" y1="74" x2="108" y2="54" stroke="#2b1b18" strokeWidth="4" />
          <circle cx="72" cy="52" r="7" fill="#ffe17d" stroke="#241614" strokeWidth="2.2" />
          <circle cx="108" cy="52" r="7" fill="#ffe17d" stroke="#241614" strokeWidth="2.2" />
          <circle cx="72" cy="52" r="2.5" fill="#241614" />
          <circle cx="108" cy="52" r="2.5" fill="#241614" />
          {/* Jagged mouth */}
          <path d="M68 124 L78 132 L90 124 L102 132 L112 124" fill="none" stroke="#f2cfa0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'fog_eel':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Canal Eel">
          {/* Mist coils */}
          <ellipse cx="90" cy="176" rx="58" ry="12" fill="#2b5f6e" opacity="0.28" />
          {/* Glowing electric fin frill */}
          <path
            d="M78 36 Q42 54 58 84 Q102 98 118 128 Q144 152 104 176"
            fill="none"
            stroke="#59d2c4"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.45"
          />
          {/* Coiled shadow serpent body */}
          <path
            d="M142 172 C164 140 122 118 82 126 C40 134 26 98 62 78 C98 58 112 36 86 24 C66 16 46 32 54 52"
            fill="none"
            stroke="#1f3440"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <path
            d="M142 172 C164 140 122 118 82 126 C40 134 26 98 62 78 C98 58 112 36 86 24 C66 16 46 32 54 52"
            fill="none"
            stroke="#366270"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Head & glowing jaws */}
          <path
            d="M106 32 L138 44 L126 68 L94 64 L82 44 Z"
            fill="#1f3440"
            stroke="#6ad6ca"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon points="104,42 120,44 112,52" fill="#9cf7e6" />
          <path d="M102 58 L130 56 L120 67 L106 65 Z" fill="#fff0b8" />
          {/* Dorsal sparks */}
          <circle cx="52" cy="86" r="5" fill="#9cf7e6" />
          <circle cx="98" cy="126" r="4.5" fill="#ffe184" />
          <circle cx="136" cy="152" r="4" fill="#9cf7e6" />
        </svg>
      );

    case 'tar_gull':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Tar Gull">
          {/* Dripping ink-tar wings */}
          <path
            d="M90 88 Q36 32 10 64 Q34 108 74 114 Z"
            fill="#23202a"
            stroke="#6c637a"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M90 88 Q144 30 170 64 Q146 108 106 114 Z"
            fill="#23202a"
            stroke="#6c637a"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Tattered tail feathers */}
          <path d="M74 134 L54 182 L90 166 L126 182 L106 134 Z" fill="#1e1b24" stroke="#5c5468" strokeWidth="2.2" />
          {/* Torso with tar sheen */}
          <ellipse cx="90" cy="108" rx="26" ry="38" fill="#322e3d" stroke="#18151d" strokeWidth="2.6" />
          <ellipse cx="90" cy="116" rx="16" ry="24" fill="#d4ccc2" opacity="0.25" />
          {/* Dripping tar beads */}
          <path d="M36 96 L36 122" stroke="#1c1922" strokeWidth="5" strokeLinecap="round" />
          <circle cx="36" cy="128" r="4" fill="#1c1922" />
          <path d="M144 96 L144 118" stroke="#1c1922" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="144" cy="124" r="3.5" fill="#1c1922" />
          {/* Head & brass beak */}
          <circle cx="90" cy="64" r="20" fill="#dcd3c6" stroke="#1e1b24" strokeWidth="2.6" />
          <polygon points="90,64 128,74 92,84" fill="#d48832" stroke="#1e1612" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Amber glowing goggle eyes */}
          <circle cx="80" cy="60" r="7" fill="#4f453b" stroke="#1e1612" strokeWidth="2" />
          <circle cx="80" cy="60" r="4" fill="#ffbe4a" />
          <circle cx="96" cy="59" r="6" fill="#4f453b" stroke="#1e1612" strokeWidth="2" />
          <circle cx="96" cy="59" r="3.2" fill="#ffbe4a" />
        </svg>
      );

    case 'crane_warden':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Crane Warden">
          {/* Tall steel-truss gantry shoulders */}
          <rect x="24" y="56" width="132" height="22" fill="#8d4a2d" stroke="#1d1614" strokeWidth="2.8" />
          <line x1="36" y1="56" x2="52" y2="78" stroke="#1d1614" strokeWidth="2.5" />
          <line x1="68" y1="56" x2="84" y2="78" stroke="#1d1614" strokeWidth="2.5" />
          <line x1="100" y1="56" x2="116" y2="78" stroke="#1d1614" strokeWidth="2.5" />
          <line x1="132" y1="56" x2="148" y2="78" stroke="#1d1614" strokeWidth="2.5" />
          {/* Massive armored body */}
          <path
            d="M46 78 L134 78 L142 152 L120 188 L98 188 L94 152 L86 152 L82 188 L60 188 L38 152 Z"
            fill="#344650"
            stroke="#1b1818"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Hazard stripes */}
          <rect x="64" y="114" width="52" height="16" fill="#e5b140" stroke="#1d1614" strokeWidth="2" />
          <path d="M74 114 L68 130 M88 114 L82 130 M102 114 L96 130" stroke="#1d1614" strokeWidth="4" />
          {/* Beacon turret head */}
          <rect x="66" y="26" width="48" height="32" rx="4" fill="#465c66" stroke="#1b1818" strokeWidth="2.8" />
          <circle cx="90" cy="42" r="10" fill="#ffcf6b" stroke="#1b1818" strokeWidth="2.5" />
          <circle cx="90" cy="42" r="4" fill="#fff7d6" />
          {/* Swinging chain & heavy iron hook */}
          <line x1="146" y1="78" x2="154" y2="132" stroke="#221e1e" strokeWidth="4" strokeDasharray="7 5" />
          <path
            d="M154 132 C168 144 166 170 144 172 C132 172 130 158 140 154"
            fill="none"
            stroke="#b5b2a8"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path d="M34 78 L22 146 L46 150 L50 96 Z" fill="#5e3d2f" stroke="#1b1818" strokeWidth="2.6" />
        </svg>
      );

    case 'harbor_leviathan':
      return (
        <svg viewBox="0 0 200 220" className={className} aria-label="Canal Leviathan">
          {/* Churning evening wake */}
          <ellipse cx="100" cy="194" rx="84" ry="18" fill="#1e5363" opacity="0.55" />
          <path d="M18 188 Q60 172 100 186 T182 188" fill="none" stroke="#85d8d0" strokeWidth="3.5" opacity="0.6" />
          {/* Coiled iron-armored barge serpent */}
          <path
            d="M36 184 Q20 120 68 88 Q100 32 134 88 Q182 122 164 184 L126 176 L100 198 L74 176 Z"
            fill="#172c38"
            stroke="#4e9e9b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Dorsal rust fins */}
          <polygon points="82,42 100,12 118,42" fill="#9c4832" stroke="#181214" strokeWidth="2.6" />
          <polygon points="56,66 44,32 76,56" fill="#823b2c" stroke="#181214" strokeWidth="2.4" />
          <polygon points="144,66 156,32 124,56" fill="#823b2c" stroke="#181214" strokeWidth="2.4" />
          {/* Heavy anchor horns & chains */}
          <path d="M22 118 Q18 76 58 72 L46 98 L40 132 Z" fill="#8c8a82" stroke="#191618" strokeWidth="2.6" />
          <path d="M178 118 Q182 76 142 72 L154 98 L160 132 Z" fill="#8c8a82" stroke="#191618" strokeWidth="2.6" />
          {/* Glowing furnace-lantern maw */}
          <circle cx="100" cy="128" r="28" fill="#0e1820" stroke="#e5b95c" strokeWidth="2.5" />
          <polygon points="74,84 94,94 78,100" fill="#ffcf6b" />
          <polygon points="126,84 106,94 122,100" fill="#ffcf6b" />
          <path d="M78 122 L88 134 L100 120 L112 134 L122 122" fill="none" stroke="#9bf7e8" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M84 146 L116 146" stroke="#f5b853" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'hedge_sprite':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Bramble Sprite">
          {/* Moss puff base */}
          <ellipse cx="90" cy="176" rx="52" ry="12" fill="#4f6e40" opacity="0.28" />
          {/* Tangled leafy cape & briar horns */}
          <path
            d="M44 156 L58 96 L40 58 L72 72 L90 36 L108 72 L140 58 L122 96 L136 156 L108 176 L90 158 L72 176 Z"
            fill="#345230"
            stroke="#1a2617"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Cut-paper rosehip berries */}
          <circle cx="52" cy="88" r="6" fill="#c94b3b" stroke="#221412" strokeWidth="2" />
          <circle cx="128" cy="96" r="5.5" fill="#c94b3b" stroke="#221412" strokeWidth="2" />
          <circle cx="66" cy="138" r="5" fill="#d96b43" stroke="#221412" strokeWidth="1.8" />
          {/* Lighter fern leaf collar */}
          <path d="M56 106 Q90 88 124 106 L112 128 Q90 116 68 128 Z" fill="#5e874a" stroke="#1e2e1a" strokeWidth="2.4" />
          {/* Twined vine arms */}
          <path d="M54 114 Q26 120 22 146" fill="none" stroke="#473524" strokeWidth="7" strokeLinecap="round" />
          <path d="M126 114 Q154 120 158 146" fill="none" stroke="#473524" strokeWidth="7" strokeLinecap="round" />
          {/* Carved wooden acorn face mask */}
          <ellipse cx="90" cy="84" rx="22" ry="20" fill="#d9c69f" stroke="#261c14" strokeWidth="2.5" />
          <polygon points="75,80 87,84 78,90" fill="#2d4a26" />
          <polygon points="105,80 93,84 102,90" fill="#2d4a26" />
          <circle cx="81" cy="85" r="2.2" fill="#f7cf73" />
          <circle cx="99" cy="85" r="2.2" fill="#f7cf73" />
          <path d="M80 96 L90 92 L100 96" fill="none" stroke="#362417" strokeWidth="2.4" strokeLinecap="round" />
          {/* Sprouting bud crest */}
          <path d="M90 36 Q78 14 64 24 Q74 36 90 36 Z" fill="#7ba858" stroke="#1d2b18" strokeWidth="2" />
          <path d="M90 36 Q102 14 116 24 Q106 36 90 36 Z" fill="#7ba858" stroke="#1d2b18" strokeWidth="2" />
        </svg>
      );

    case 'terracotta_potter':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Pottery Golem">
          {/* Dust shadow */}
          <ellipse cx="90" cy="180" rx="58" ry="12" fill="#754330" opacity="0.28" />
          {/* Chunky stacked terracotta legs */}
          <rect x="52" y="142" width="28" height="38" rx="4" fill="#9c4f35" stroke="#291712" strokeWidth="2.6" />
          <rect x="100" y="142" width="28" height="38" rx="4" fill="#9c4f35" stroke="#291712" strokeWidth="2.6" />
          {/* Big cracked planter-pot torso */}
          <path
            d="M42 78 L138 78 L124 152 L56 152 Z"
            fill="#ba6040"
            stroke="#291712"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="34" y="64" width="112" height="18" rx="3" fill="#cf724e" stroke="#291712" strokeWidth="2.8" />
          {/* Ornamental painted band & cracks */}
          <rect x="46" y="108" width="88" height="14" fill="#e6cfa4" stroke="#291712" strokeWidth="2" />
          <path d="M58 108 L68 122 L78 108 L88 122 L98 108 L108 122 L118 108" fill="none" stroke="#4f6e40" strokeWidth="2.4" />
          <path d="M104 78 L98 98 L108 108" fill="none" stroke="#291712" strokeWidth="2.6" strokeLinecap="round" />
          {/* Succulent & blooming crown sprouting from top */}
          <path d="M62 64 Q42 36 68 38 Q78 20 90 42 Q102 18 112 38 Q138 36 118 64 Z" fill="#4f7c46" stroke="#1e2b1a" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="90" cy="36" r="10" fill="#e89a4d" stroke="#261910" strokeWidth="2.2" />
          <circle cx="90" cy="36" r="4" fill="#f7e2a3" />
          {/* Heavy clay-shard fists */}
          <path d="M36 88 L12 112 L24 146 L48 134 Z" fill="#a85438" stroke="#291712" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M144 88 L168 112 L156 146 L132 134 Z" fill="#a85438" stroke="#291712" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Glowing kiln eyes */}
          <polygon points="68,88 86,92 72,102" fill="#ffe184" stroke="#291712" strokeWidth="1.8" />
          <polygon points="112,88 94,92 108,102" fill="#ffe184" stroke="#291712" strokeWidth="1.8" />
        </svg>
      );

    case 'wind_beetle':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Gale Beetle">
          {/* Swirling wind draft */}
          <path d="M24 166 Q66 156 114 168 T162 158" fill="none" stroke="#6f9c88" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
          {/* Translucent fluttering glass wings */}
          <path
            d="M84 96 Q24 38 14 82 Q24 128 82 116 Z"
            fill="#d9efe4"
            stroke="#365c4b"
            strokeWidth="2.5"
            opacity="0.88"
          />
          <path
            d="M96 96 Q156 38 166 82 Q156 128 98 116 Z"
            fill="#d9efe4"
            stroke="#365c4b"
            strokeWidth="2.5"
            opacity="0.88"
          />
          {/* Wing veins */}
          <path d="M78 100 L30 78 M76 106 L32 102" stroke="#5c8a75" strokeWidth="1.8" />
          <path d="M102 100 L150 78 M104 106 L148 102" stroke="#5c8a75" strokeWidth="1.8" />
          {/* Iridescent brass-teal armored carapace */}
          <ellipse cx="90" cy="116" rx="34" ry="44" fill="#2d5a4b" stroke="#182b24" strokeWidth="3" />
          <path d="M90 72 L90 160" stroke="#182b24" strokeWidth="2.8" />
          <path d="M62 100 Q90 86 118 100" fill="none" stroke="#d9a44c" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 128 Q90 116 120 128" fill="none" stroke="#7fb39c" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          {/* Curved golden rhinoceros horn */}
          <path
            d="M78 78 Q90 42 102 78 L96 62 Q108 32 90 18 Q72 32 84 62 Z"
            fill="#d99f41"
            stroke="#261b0e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Bright amber eyes & delicate legs */}
          <circle cx="72" cy="76" r="5" fill="#ffdf7d" stroke="#1a2621" strokeWidth="2" />
          <circle cx="108" cy="76" r="5" fill="#ffdf7d" stroke="#1a2621" strokeWidth="2" />
          <path d="M58 134 L34 152 L38 172" fill="none" stroke="#1c2b24" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M122 134 L146 152 L142 172" fill="none" stroke="#1c2b24" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'trellis_knight':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Trellis Knight">
          {/* Ground shadow */}
          <ellipse cx="90" cy="184" rx="54" ry="12" fill="#2e4028" opacity="0.32" />
          {/* Lattice wood shield on left */}
          <g transform="rotate(-8 46 116)">
            <rect x="20" y="70" width="52" height="84" rx="6" fill="#825636" stroke="#241810" strokeWidth="2.8" />
            <line x1="20" y1="92" x2="72" y2="124" stroke="#d4b386" strokeWidth="3" />
            <line x1="20" y1="124" x2="72" y2="92" stroke="#d4b386" strokeWidth="3" />
            <line x1="20" y1="108" x2="72" y2="108" stroke="#5e3d24" strokeWidth="3" />
            <line x1="46" y1="70" x2="46" y2="154" stroke="#5e3d24" strokeWidth="3" />
            <circle cx="32" cy="84" r="5" fill="#c95a33" />
            <circle cx="60" cy="138" r="5" fill="#e6a64c" />
          </g>
          {/* Armored cedar & ivy torso */}
          <path
            d="M58 64 L122 64 L132 146 L112 184 L94 184 L90 148 L86 184 L68 184 L48 146 Z"
            fill="#435e3e"
            stroke="#1b2618"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Crossed wooden trellis chest plate */}
          <path d="M68 78 L112 122 M112 78 L68 122" stroke="#a67449" strokeWidth="6" strokeLinecap="round" />
          <path d="M68 78 L112 122 M112 78 L68 122" stroke="#261910" strokeWidth="1.6" strokeLinecap="round" />
          {/* Iron helmet & rose plume */}
          <rect x="68" y="28" width="44" height="38" rx="10" fill="#636b64" stroke="#1e211e" strokeWidth="2.8" />
          <rect x="74" y="42" width="32" height="9" rx="2" fill="#1e211e" />
          <line x1="78" y1="46" x2="88" y2="46" stroke="#ffcf6b" strokeWidth="3" strokeLinecap="round" />
          <line x1="92" y1="46" x2="102" y2="46" stroke="#ffcf6b" strokeWidth="3" strokeLinecap="round" />
          <path d="M90 28 Q112 8 134 24 Q112 36 90 28 Z" fill="#b84237" stroke="#241412" strokeWidth="2.2" />
          {/* Giant garden-shears greatsword */}
          <path d="M134 128 L164 26 L146 32 L126 122 Z" fill="#cbd3cf" stroke="#1e2421" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M136 126 L148 48 L130 62 L126 122 Z" fill="#9fb0a8" stroke="#1e2421" strokeWidth="2" />
          <circle cx="132" cy="126" r="6" fill="#d9a44c" stroke="#24180e" strokeWidth="2" />
          <rect x="128" y="132" width="10" height="28" rx="3" fill="#6e442c" stroke="#24180e" strokeWidth="2.2" />
        </svg>
      );

    case 'sleet_heron':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Sleet Heron">
          {/* Frost mist halo */}
          <circle cx="92" cy="96" r="62" fill="#9ad4f5" opacity="0.22" />
          {/* Tall heron legs in dock frost */}
          <line x1="78" y1="138" x2="72" y2="184" stroke="#263e52" strokeWidth="4" strokeLinecap="round" />
          <line x1="104" y1="138" x2="112" y2="184" stroke="#263e52" strokeWidth="4" strokeLinecap="round" />
          <path d="M62 184 L82 184 M102 184 L122 184" stroke="#263e52" strokeWidth="3.5" strokeLinecap="round" />
          {/* Layered paper frost wings & cloak */}
          <path
            d="M42 128 Q56 76 112 78 L142 118 Q104 146 58 142 Z"
            fill="#476e8c"
            stroke="#1b2d3b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M28 118 Q54 88 94 94 Q74 128 36 138 Z"
            fill="#b8dff5"
            stroke="#1b2d3b"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Long S-curved neck & frost-crested head */}
          <path
            d="M78 96 Q64 58 84 36 Q102 22 116 34 Q102 48 96 68 Q94 84 102 98 Z"
            fill="#e4f3fc"
            stroke="#1b2d3b"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Ice-feather crest */}
          <polygon points="82,30 62,16 74,38 56,34 76,46" fill="#6ab9e8" stroke="#1b2d3b" strokeWidth="2" strokeLinejoin="round" />
          {/* Sharp icicle bill */}
          <polygon points="112,34 160,44 110,48" fill="#8fd3f7" stroke="#1b2d3b" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Piercing frost eye */}
          <circle cx="102" cy="36" r="4" fill="#183247" />
          <circle cx="103" cy="35" r="1.6" fill="#e6f9ff" />
          {/* Hanging icicle tail feathers */}
          <polygon points="44,132 34,158 54,142" fill="#cdebfa" stroke="#1b2d3b" strokeWidth="2" />
          <polygon points="58,136 52,166 70,144" fill="#8fd3f7" stroke="#1b2d3b" strokeWidth="2" />
        </svg>
      );

    case 'spark_mantis':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Storm Mantis">
          {/* Static spark aura */}
          <circle cx="90" cy="94" r="64" fill="#f5d358" opacity="0.2" />
          <path d="M26 70 L46 58 L38 78 L58 68" fill="none" stroke="#f0be35" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M154 70 L134 58 L142 78 L122 68" fill="none" stroke="#f0be35" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Mantis hind legs */}
          <path d="M76 134 L46 154 L36 184" fill="none" stroke="#2c2440" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M104 134 L134 154 L144 184" fill="none" stroke="#2c2440" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          {/*Segmented thunder-indigo thorax & abdomen */}
          <ellipse cx="90" cy="136" rx="22" ry="30" fill="#3b335c" stroke="#1c162e" strokeWidth="2.8" />
          <path d="M72 132 L108 132 M74 146 L106 146" stroke="#f5cb53" strokeWidth="2.4" />
          <polygon points="80,80 100,80 96,120 84,120" fill="#52467d" stroke="#1c162e" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Crackling scythe forelegs */}
          <path d="M80 86 L42 68 L28 112 L50 96 L48 124" fill="#f2c444" stroke="#1c162e" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M100 86 L138 68 L152 112 L130 96 L132 124" fill="#f2c444" stroke="#1c162e" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Triangular mantis head & glowing amber eyes */}
          <polygon points="66,42 114,42 90,78" fill="#635494" stroke="#1c162e" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="72" cy="48" r="8" fill="#ffe169" stroke="#1c162e" strokeWidth="2.2" />
          <circle cx="108" cy="48" r="8" fill="#ffe169" stroke="#1c162e" strokeWidth="2.2" />
          <circle cx="73" cy="48" r="3" fill="#1c162e" />
          <circle cx="107" cy="48" r="3" fill="#1c162e" />
          {/* Lightning bolt antennae */}
          <path d="M82 42 L68 18 L78 18 L64 4" fill="none" stroke="#ffdf6b" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M98 42 L112 18 L102 18 L116 4" fill="none" stroke="#ffdf6b" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'squall_sentinel':
      return (
        <svg viewBox="0 0 180 200" className={className} aria-label="Squall Sentinel">
          {/* Swirling wind arcs behind */}
          <circle cx="90" cy="88" r="68" fill="#6ec4a4" opacity="0.2" />
          <path d="M20 72 Q52 24 102 32" fill="none" stroke="#53a88a" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M160 112 Q132 162 82 154" fill="none" stroke="#53a88a" strokeWidth="3.5" strokeLinecap="round" />
          {/* Spinning brass-and-canvas windvane blades */}
          <polygon points="90,82 54,18 76,12 96,74" fill="#d9efe5" stroke="#1c382f" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="90,82 146,42 156,62 98,90" fill="#a8dec6" stroke="#1c382f" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="90,82 132,144 112,154 84,90" fill="#d9efe5" stroke="#1c382f" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="90,82 32,118 24,98 84,74" fill="#a8dec6" stroke="#1c382f" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Armored weather-tower torso */}
          <path
            d="M58 76 L122 76 L132 164 L90 184 L48 164 Z"
            fill="#2b4f45"
            stroke="#162923"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Central turbine eye core */}
          <circle cx="90" cy="98" r="20" fill="#d49e42" stroke="#1f160d" strokeWidth="2.6" />
          <circle cx="90" cy="98" r="10" fill="#baf7dc" stroke="#162923" strokeWidth="2" />
          {/* Brass crest helmet */}
          <polygon points="68,62 90,26 112,62" fill="#d49e42" stroke="#1f160d" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="74" y="54" width="32" height="10" rx="2" fill="#162923" />
          <line x1="79" y1="59" x2="101" y2="59" stroke="#96f7d2" strokeWidth="3.5" strokeLinecap="round" />
          {/* Paired gale-glaive arms */}
          <path d="M48 106 L22 146 L42 154 L56 124 Z" fill="#6ab598" stroke="#162923" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M132 106 L158 146 L138 154 L124 124 Z" fill="#6ab598" stroke="#162923" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );

    case 'greenhouse_monarch':
      return (
        <svg viewBox="0 0 200 220" className={className} aria-label="Glasshouse Monarch">
          {/* Radiant golden-hour conservatory halo */}
          <circle cx="100" cy="96" r="72" fill="#f0c869" opacity="0.24" />
          <path
            d="M36 118 A64 64 0 0 1 164 118"
            fill="none"
            stroke="#597a5e"
            strokeWidth="5"
          />
          <path
            d="M54 118 A46 46 0 0 1 146 118"
            fill="none"
            stroke="#d4aa60"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
          {/* Stained-glass monarch butterfly wings */}
          <path
            d="M96 98 Q32 14 14 78 Q18 134 86 122 Z"
            fill="#8ec7b0"
            stroke="#243d32"
            strokeWidth="3"
            strokeLinejoin="round"
            opacity="0.92"
          />
          <path
            d="M104 98 Q168 14 186 78 Q182 134 114 122 Z"
            fill="#8ec7b0"
            stroke="#243d32"
            strokeWidth="3"
            strokeLinejoin="round"
            opacity="0.92"
          />
          {/* Warm amber stained-glass panes inside wings */}
          <polygon points="36,78 72,62 76,98 34,104" fill="#e8a454" opacity="0.82" stroke="#243d32" strokeWidth="2" />
          <polygon points="164,78 128,62 124,98 166,104" fill="#e8a454" opacity="0.82" stroke="#243d32" strokeWidth="2" />
          <path d="M90 122 Q48 146 38 186 Q76 188 94 146 Z" fill="#52826c" stroke="#1e3028" strokeWidth="2.6" />
          <path d="M110 122 Q152 146 162 186 Q124 188 106 146 Z" fill="#52826c" stroke="#1e3028" strokeWidth="2.6" />
          {/* Tall terracotta & brass royal robe */}
          <path
            d="M72 90 L128 90 L140 198 L100 184 L60 198 Z"
            fill="#324a36"
            stroke="#1b261d"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="88,90 112,90 118,186 100,174 82,186" fill="#e8cfa0" stroke="#261c12" strokeWidth="2.2" />
          {/* Botanical wrought-iron crown */}
          <polygon
            points="72,66 78,28 92,48 100,16 108,48 122,28 128,66"
            fill="#e5b95c"
            stroke="#241810"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="40" r="6" fill="#c94b3b" stroke="#241810" strokeWidth="1.8" />
          {/* Porcelain mask face */}
          <ellipse cx="100" cy="78" rx="22" ry="20" fill="#f3ebd6" stroke="#261c14" strokeWidth="2.6" />
          <polygon points="82,76 96,80 86,86" fill="#b84a32" />
          <polygon points="118,76 104,80 114,86" fill="#b84a32" />
          <circle cx="88" cy="80" r="2.2" fill="#ffe694" />
          <circle cx="112" cy="80" r="2.2" fill="#ffe694" />
          {/* Blooming brass scepter */}
          <line x1="146" y1="68" x2="146" y2="196" stroke="#8a6024" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="146" cy="58" r="14" fill="#e8a454" stroke="#261a0e" strokeWidth="2.4" />
          <circle cx="146" cy="58" r="6" fill="#fff0b8" />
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
