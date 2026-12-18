import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Download,
  Image as ImageIcon,
  KeyRound,
  Lock,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { ELEMENT_META } from '../game/data';
import { STATUS_BY_ID, STATUSES } from '../game/statuses';
import {
  ArtifactId,
  ElementType,
  EnemyArtId,
  EnemyIntent,
  HeroId,
  StatusId,
  StatusStacks,
} from '../game/types';
import {
  buildWorkshopExportJson,
  clearWorkshopPin,
  getBaseArtifacts,
  getBaseEnemies,
  getBaseHeroes,
  getBaseSkillRecords,
  getCustomEnemyImage,
  getCustomHeroImage,
  getEffectiveArtifactById,
  getEffectiveEnemy,
  getEffectiveHero,
  getEffectiveSkillById,
  getTotalOverrideCount,
  importWorkshopJsonText,
  isArtifactEdited,
  isEnemyEdited,
  isHeroEdited,
  isSkillEdited,
  markPinSetupSkipped,
  MAX_CUSTOM_ART_HEIGHT,
  MAX_CUSTOM_ART_WIDTH,
  processImageFileToWebp,
  processImagePathToWebp,
  resetAllOverrides,
  resetArtifactOverride,
  resetEnemyOverride,
  resetHeroOverride,
  resetSkillOverride,
  revertEnemyImageOverride,
  revertHeroImageOverride,
  saveArtifactOverride,
  saveEnemyImageOverride,
  saveEnemyOverride,
  saveHeroImageOverride,
  saveHeroOverride,
  saveSkillOverride,
  setWorkshopPin,
  useWorkshopState,
  validateArtifactDraft,
  validateEnemyDraft,
  validateHeroDraft,
  validateSkillDraft,
  ValidationErrors,
  verifyPin,
  WorkshopImageOverride,
} from '../game/workshop';
import { ArtifactIcon } from './ArtifactBar';
import { ElementIcon, EnemyIllustration, HeroPortrait } from './CardArt';

type WorkshopTab = 'HEROES' | 'SKILLS' | 'ENEMIES' | 'ARTIFACTS';

const ALL_ELEMENTS: ElementType[] = [
  'FIRE',
  'SLASH',
  'PIERCE',
  'ICE',
  'LIGHTNING',
  'WIND',
];

interface WorkshopModalProps {
  onClose: () => void;
}

interface HeroDraft {
  name: string;
  title: string;
  maxHp: number;
  maxEnergy: number;
  guardBlock: number;
}

interface SkillDraft {
  name: string;
  cost: number;
  damage: number;
  bonusBlock: number;
  element: ElementType;
  applyStatuses: StatusStacks;
  refundEp: number;
  grantFreeAction: number;
}

interface EnemyIntentDraft {
  kind: EnemyIntent['kind'];
  label: string;
  damage: number;
  hits: number;
  block: number;
  hasDamage: boolean;
  hasHits: boolean;
  hasBlock: boolean;
}

interface EnemyDraft {
  maxHp: number;
  weakness: ElementType;
  breakMax: number;
  intents: EnemyIntentDraft[];
}

interface ArtifactDraft {
  name: string;
  summary: string;
}

function buildHeroDraft(heroId: string): HeroDraft {
  const eff = getEffectiveHero(heroId);
  return {
    name: eff.name,
    title: eff.title,
    maxHp: eff.maxHp,
    maxEnergy: eff.maxEnergy,
    guardBlock: eff.guardBlock,
  };
}

function buildSkillDraft(skillId: string): SkillDraft {
  const eff = getEffectiveSkillById(skillId);
  const statuses: StatusStacks = {};
  for (const s of STATUSES) {
    statuses[s.id] = eff?.applyStatuses?.[s.id] ?? 0;
  }
  return {
    name: eff?.name ?? '',
    cost: eff?.cost ?? 1,
    damage: eff?.damage ?? 0,
    bonusBlock: eff?.bonusBlock ?? 0,
    element: eff?.element ?? 'FIRE',
    applyStatuses: statuses,
    refundEp: 0,
    grantFreeAction: 0,
  };
}

function buildEnemyDraft(enemyId: string): EnemyDraft {
  const eff = getEffectiveEnemy(enemyId);
  return {
    maxHp: eff?.maxHp ?? 1,
    weakness: eff?.weakness ?? 'FIRE',
    breakMax: eff?.breakMax ?? 2,
    intents: (eff?.intents ?? []).map((intent) => ({
      kind: intent.kind,
      label: intent.label,
      damage: intent.damage ?? 0,
      hits: intent.hits ?? 1,
      block: intent.block ?? 0,
      hasDamage: intent.damage !== undefined,
      hasHits: intent.hits !== undefined || intent.kind === 'MULTI',
      hasBlock: intent.block !== undefined || intent.kind === 'DEFEND_BUFF',
    })),
  };
}

function buildArtifactDraft(artifactId: ArtifactId): ArtifactDraft {
  const eff = getEffectiveArtifactById(artifactId);
  return {
    name: eff.name,
    summary: eff.summary,
  };
}

function parseNumInput(raw: string): number {
  if (raw.trim() === '') return NaN;
  return Number(raw);
}

const FieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mt-1 flex items-start gap-1 text-[11px] font-bold leading-snug text-[#b91c1c]"
    >
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

interface CardArtEditorProps {
  kind: 'hero' | 'enemy';
  targetId: string;
  appliedImage?: WorkshopImageOverride;
  onApply: (image: WorkshopImageOverride) => Promise<void>;
  onRevert: () => Promise<void>;
}

const CardArtEditor: React.FC<CardArtEditorProps> = ({
  kind,
  targetId,
  appliedImage,
  onApply,
  onRevert,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pathInput, setPathInput] = useState('');
  const [stagedImage, setStagedImage] = useState<WorkshopImageOverride | null>(null);
  const [artError, setArtError] = useState<string | null>(null);
  const [artStatus, setArtStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setArtError(null);
    setArtStatus(null);
    try {
      const processed = await processImageFileToWebp(file);
      setStagedImage(processed);
      setArtStatus(
        `Converted to ${processed.width}×${processed.height} WebP. Review preview and click Apply.`
      );
    } catch (err) {
      setArtError(err instanceof Error ? err.message : 'Failed to process image file.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadPath = async () => {
    if (!pathInput.trim()) {
      setArtError('Enter an image file path or URL first.');
      return;
    }
    setBusy(true);
    setArtError(null);
    setArtStatus(null);
    try {
      const processed = await processImagePathToWebp(pathInput);
      setStagedImage(processed);
      setArtStatus(
        `Converted to ${processed.width}×${processed.height} WebP. Review preview and click Apply.`
      );
    } catch (err) {
      setArtError(err instanceof Error ? err.message : 'Failed to load image from path.');
    } finally {
      setBusy(false);
    }
  };

  const handleApply = async () => {
    if (!stagedImage) return;
    setBusy(true);
    setArtError(null);
    try {
      await onApply(stagedImage);
      setStagedImage(null);
      setPathInput('');
      setArtStatus('Custom WebP art applied to cards, portraits, Character Select & Compendium.');
    } catch (err) {
      setArtError(err instanceof Error ? err.message : 'Failed to save custom image.');
    } finally {
      setBusy(false);
    }
  };

  const handleRevert = async () => {
    setBusy(true);
    setArtError(null);
    try {
      if (stagedImage) {
        setStagedImage(null);
        setArtStatus('Staged preview discarded.');
      }
      if (appliedImage) {
        await onRevert();
        setArtStatus('Reverted to built-in card art.');
      }
    } finally {
      setBusy(false);
    }
  };

  const previewImage = stagedImage ?? appliedImage;

  return (
    <div className="rounded-[4px] border border-[#c5d1de] bg-[#f4f7fa] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0f1722]">
          <ImageIcon className="h-4 w-4 text-[#0ea5e9]" />
          <span>Card Art (Max {MAX_CUSTOM_ART_WIDTH}×{MAX_CUSTOM_ART_HEIGHT} WebP)</span>
        </div>
        {appliedImage && (
          <span className="rounded-[2px] bg-[#0f1722] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#38bdf8] tabular-nums">
            Custom {appliedImage.width}×{appliedImage.height}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-col sm:flex-row gap-3 items-start">
        {/* Live Art Preview Frame */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div
            className={`relative h-[108px] w-[82px] overflow-hidden rounded-[4px] border-2 border-[#0f1722] ${
              kind === 'hero' ? 'bg-[#f4ebd3]' : 'bg-[#16212e]'
            }`}
          >
            {previewImage ? (
              <img
                src={previewImage.dataUrl}
                alt="Custom card art preview"
                className="h-full w-full object-contain object-center"
              />
            ) : kind === 'hero' ? (
              <HeroPortrait heroId={targetId as HeroId} fit="contain" className="h-full w-full" />
            ) : (
              <EnemyIllustration artId={targetId as EnemyArtId} className="h-full w-full" />
            )}
          </div>
          {stagedImage && (
            <span className="rounded-[2px] bg-[#f4b942] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0f1722]">
              PREVIEW
            </span>
          )}
        </div>

        {/* Upload / Path Controls */}
        <div className="min-w-0 flex-1 w-full space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              aria-label="Upload card art file"
              className="hidden"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[3px] border border-[#0f1722] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0f1722] hover:bg-[#e6ecf2] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5 text-[#0ea5e9]" />
              <span>Upload Image</span>
            </button>

            {stagedImage && (
              <button
                type="button"
                disabled={busy}
                onClick={handleApply}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[3px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-3 py-1.5 text-xs font-extrabold text-[#0f1722] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Apply Art</span>
              </button>
            )}

            {(stagedImage || appliedImage) && (
              <button
                type="button"
                disabled={busy}
                onClick={handleRevert}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[3px] border border-[#c5d1de] bg-white hover:border-[#dc3545] hover:text-[#b91c1c] px-3 py-1.5 text-xs font-extrabold text-[#4b5c6e] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{stagedImage && !appliedImage ? 'Discard' : 'Revert Art'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-1.5">
            <input
              type="text"
              value={pathInput}
              onChange={(e) => setPathInput(e.target.value)}
              placeholder="Paste path (/assets/...) or image URL"
              aria-label="Paste image path or URL"
              className="min-h-[44px] min-w-0 flex-1 rounded-[3px] border border-[#94a8be] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0f1722] placeholder:text-[#64748b] focus:border-[#0ea5e9] focus:outline-none"
            />
            <button
              type="button"
              disabled={busy}
              onClick={handleLoadPath}
              className="min-h-[44px] shrink-0 rounded-[3px] border border-[#263547] bg-[#0f1722] px-3 py-1.5 text-xs font-extrabold text-[#f4f7fa] hover:border-[#38bdf8] hover:text-[#38bdf8] transition-colors cursor-pointer disabled:opacity-50"
            >
              Load Path
            </button>
          </div>

          {artError && <FieldError message={artError} />}
          {artStatus && !artError && (
            <div className="text-[11px] font-bold text-[#047857]">{artStatus}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export const WorkshopModal: React.FC<WorkshopModalProps> = ({ onClose }) => {
  const workshop = useWorkshopState();
  const baseHeroes = useMemo(() => getBaseHeroes(), []);
  const baseSkills = useMemo(() => getBaseSkillRecords(), []);
  const baseEnemies = useMemo(() => getBaseEnemies(), []);
  const baseArtifacts = useMemo(() => getBaseArtifacts(), []);

  const [sessionUnlocked, setSessionUnlocked] = useState(
    () => workshop.pinSetupSeen && !workshop.pinHash
  );
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [showPinManager, setShowPinManager] = useState(false);
  const [newPinDraft, setNewPinDraft] = useState('');

  const [tab, setTab] = useState<WorkshopTab>('HEROES');
  const [search, setSearch] = useState('');
  const [mobileShowEditor, setMobileShowEditor] = useState(false);

  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    () => baseHeroes[0]?.id ?? 'mina'
  );
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    () => baseSkills[0]?.ability.id ?? 'mina-strike'
  );
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>(
    () => baseEnemies[0]?.id ?? 'alley_imp'
  );
  const [selectedArtifactId, setSelectedArtifactId] = useState<ArtifactId>(
    () => baseArtifacts[0]?.id ?? 'first_guard_free'
  );

  const [heroDraft, setHeroDraft] = useState<HeroDraft>(() =>
    buildHeroDraft(baseHeroes[0]?.id ?? 'mina')
  );
  const [skillDraft, setSkillDraft] = useState<SkillDraft>(() =>
    buildSkillDraft(baseSkills[0]?.ability.id ?? 'mina-strike')
  );
  const [enemyDraft, setEnemyDraft] = useState<EnemyDraft>(() =>
    buildEnemyDraft(baseEnemies[0]?.id ?? 'alley_imp')
  );
  const [artifactDraft, setArtifactDraft] = useState<ArtifactDraft>(() =>
    buildArtifactDraft(baseArtifacts[0]?.id ?? 'first_guard_free')
  );

  const [saveErrors, setSaveErrors] = useState<ValidationErrors>({});
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const totalOverrides = getTotalOverrideCount(workshop.overrides);

  const selectHero = (id: string) => {
    setSelectedHeroId(id);
    setHeroDraft(buildHeroDraft(id));
    setSaveErrors({});
    setMobileShowEditor(true);
  };

  const selectSkill = (id: string) => {
    setSelectedSkillId(id);
    setSkillDraft(buildSkillDraft(id));
    setSaveErrors({});
    setMobileShowEditor(true);
  };

  const selectEnemy = (id: string) => {
    setSelectedEnemyId(id);
    setEnemyDraft(buildEnemyDraft(id));
    setSaveErrors({});
    setMobileShowEditor(true);
  };

  const selectArtifact = (id: ArtifactId) => {
    setSelectedArtifactId(id);
    setArtifactDraft(buildArtifactDraft(id));
    setSaveErrors({});
    setMobileShowEditor(true);
  };

  const switchTab = (nextTab: WorkshopTab) => {
    setTab(nextTab);
    setSaveErrors({});
    setMobileShowEditor(false);
    if (nextTab === 'HEROES') setHeroDraft(buildHeroDraft(selectedHeroId));
    if (nextTab === 'SKILLS') setSkillDraft(buildSkillDraft(selectedSkillId));
    if (nextTab === 'ENEMIES') setEnemyDraft(buildEnemyDraft(selectedEnemyId));
    if (nextTab === 'ARTIFACTS') setArtifactDraft(buildArtifactDraft(selectedArtifactId));
  };

  const query = search.trim().toLowerCase();

  const filteredHeroes = useMemo(
    () =>
      baseHeroes.filter((h) => {
        const eff = getEffectiveHero(h.id);
        if (!query) return true;
        return (
          eff.name.toLowerCase().includes(query) ||
          eff.title.toLowerCase().includes(query) ||
          h.id.toLowerCase().includes(query)
        );
      }),
    [baseHeroes, query, workshop]
  );

  const filteredSkills = useMemo(
    () =>
      baseSkills.filter((rec) => {
        const eff = getEffectiveSkillById(rec.ability.id) ?? rec.ability;
        if (!query) return true;
        return (
          eff.name.toLowerCase().includes(query) ||
          rec.ability.id.toLowerCase().includes(query) ||
          rec.groupLabel.toLowerCase().includes(query) ||
          eff.element.toLowerCase().includes(query)
        );
      }),
    [baseSkills, query, workshop]
  );

  const filteredEnemies = useMemo(
    () =>
      baseEnemies.filter((e) => {
        const eff = getEffectiveEnemy(e.id) ?? e;
        if (!query) return true;
        return (
          eff.name.toLowerCase().includes(query) ||
          e.id.toLowerCase().includes(query) ||
          eff.weakness.toLowerCase().includes(query)
        );
      }),
    [baseEnemies, query, workshop]
  );

  const filteredArtifacts = useMemo(
    () =>
      baseArtifacts.filter((a) => {
        const eff = getEffectiveArtifactById(a.id);
        if (!query) return true;
        return (
          eff.name.toLowerCase().includes(query) ||
          eff.summary.toLowerCase().includes(query) ||
          a.id.toLowerCase().includes(query)
        );
      }),
    [baseArtifacts, query, workshop]
  );

  // Live validation preview while editing
  const liveErrors: ValidationErrors = useMemo(() => {
    if (tab === 'HEROES') return validateHeroDraft(heroDraft);
    if (tab === 'SKILLS') {
      return validateSkillDraft({
        ...skillDraft,
        grantFreeAction: skillDraft.grantFreeAction !== 0,
      });
    }
    if (tab === 'ENEMIES') return validateEnemyDraft(enemyDraft);
    return validateArtifactDraft(artifactDraft);
  }, [artifactDraft, enemyDraft, heroDraft, skillDraft, tab]);

  const displayedErrors = useMemo(
    () => ({ ...liveErrors, ...saveErrors }),
    [liveErrors, saveErrors]
  );
  const hasAnyError = Object.keys(displayedErrors).length > 0;

  // ---------- Save & Reset Handlers ----------

  const handleSaveCurrent = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);

    if (tab === 'HEROES') {
      const errs = await saveHeroOverride(selectedHeroId, heroDraft);
      if (Object.keys(errs).length > 0) {
        setSaveErrors(errs);
        setBanner({ kind: 'error', text: 'Fix the highlighted validation errors before saving.' });
        return;
      }
      setSaveErrors({});
      setHeroDraft(buildHeroDraft(selectedHeroId));
      setBanner({
        kind: 'success',
        text: `Saved ${heroDraft.name.trim()} to IndexedDB. Applies starting next new run.`,
      });
      return;
    }

    if (tab === 'SKILLS') {
      const preErrs = validateSkillDraft({
        ...skillDraft,
        grantFreeAction: skillDraft.grantFreeAction !== 0,
      });
      const errs =
        Object.keys(preErrs).length > 0
          ? preErrs
          : await saveSkillOverride(selectedSkillId, {
              name: skillDraft.name,
              cost: skillDraft.cost,
              damage: skillDraft.damage,
              bonusBlock: skillDraft.bonusBlock,
              element: skillDraft.element,
              applyStatuses: skillDraft.applyStatuses,
            });
      if (Object.keys(errs).length > 0) {
        setSaveErrors(errs);
        setBanner({ kind: 'error', text: 'Fix the highlighted validation errors before saving.' });
        return;
      }
      setSaveErrors({});
      setSkillDraft(buildSkillDraft(selectedSkillId));
      setBanner({
        kind: 'success',
        text: `Saved skill "${skillDraft.name.trim()}" to IndexedDB. Applies starting next new run.`,
      });
      return;
    }

    if (tab === 'ENEMIES') {
      const errs = await saveEnemyOverride(selectedEnemyId, enemyDraft);
      if (Object.keys(errs).length > 0) {
        setSaveErrors(errs);
        setBanner({ kind: 'error', text: 'Fix the highlighted validation errors before saving.' });
        return;
      }
      setSaveErrors({});
      setEnemyDraft(buildEnemyDraft(selectedEnemyId));
      const enemyName = getEffectiveEnemy(selectedEnemyId)?.name ?? selectedEnemyId;
      setBanner({
        kind: 'success',
        text: `Saved ${enemyName} to IndexedDB. Applies starting next new run.`,
      });
      return;
    }

    const errs = await saveArtifactOverride(selectedArtifactId, artifactDraft);
    if (Object.keys(errs).length > 0) {
      setSaveErrors(errs);
      setBanner({ kind: 'error', text: 'Fix the highlighted validation errors before saving.' });
      return;
    }
    setSaveErrors({});
    setArtifactDraft(buildArtifactDraft(selectedArtifactId));
    setBanner({
      kind: 'success',
      text: `Saved artifact "${artifactDraft.name.trim()}" to IndexedDB. Applies starting next new run.`,
    });
  };

  const handleResetCurrent = async () => {
    setSaveErrors({});
    if (tab === 'HEROES') {
      await resetHeroOverride(selectedHeroId);
      setHeroDraft(buildHeroDraft(selectedHeroId));
      setBanner({ kind: 'success', text: 'Restored original hero data and card art.' });
    } else if (tab === 'SKILLS') {
      await resetSkillOverride(selectedSkillId);
      setSkillDraft(buildSkillDraft(selectedSkillId));
      setBanner({ kind: 'success', text: 'Restored original skill values.' });
    } else if (tab === 'ENEMIES') {
      await resetEnemyOverride(selectedEnemyId);
      setEnemyDraft(buildEnemyDraft(selectedEnemyId));
      setBanner({ kind: 'success', text: 'Restored original enemy values and card art.' });
    } else {
      await resetArtifactOverride(selectedArtifactId);
      setArtifactDraft(buildArtifactDraft(selectedArtifactId));
      setBanner({ kind: 'success', text: 'Restored original artifact text.' });
    }
  };

  const handleResetAll = async () => {
    await resetAllOverrides();
    setConfirmResetAll(false);
    setSaveErrors({});
    setHeroDraft(buildHeroDraft(selectedHeroId));
    setSkillDraft(buildSkillDraft(selectedSkillId));
    setEnemyDraft(buildEnemyDraft(selectedEnemyId));
    setArtifactDraft(buildArtifactDraft(selectedArtifactId));
    setBanner({ kind: 'success', text: 'All Workshop edits and custom art were reset to defaults.' });
  };

  const handleExport = () => {
    const json = buildWorkshopExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `down-district-workshop-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBanner({
      kind: 'success',
      text: `Exported Workshop overrides (${totalOverrides} active edit${
        totalOverrides === 1 ? '' : 's'
      }) as JSON.`,
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importWorkshopJsonText(text);
      if (!res.ok) {
        setBanner({ kind: 'error', text: res.error });
        return;
      }
      setHeroDraft(buildHeroDraft(selectedHeroId));
      setSkillDraft(buildSkillDraft(selectedSkillId));
      setEnemyDraft(buildEnemyDraft(selectedEnemyId));
      setArtifactDraft(buildArtifactDraft(selectedArtifactId));
      setSaveErrors({});
      setBanner({
        kind: 'success',
        text: `Imported ${res.importedCount} override${
          res.importedCount === 1 ? '' : 's'
        } (including images). Applies starting next new run.`,
      });
    } catch {
      setBanner({ kind: 'error', text: 'Could not read the selected JSON file.' });
    }
  };

  // ---------- First-Open Optional PIN Setup & Convenience Lock Screen ----------

  if (!workshop.pinSetupSeen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Workshop First-Time Setup"
        className="fixed inset-0 z-[80] flex items-center justify-center bg-[#090e15]/88 p-3 sm:p-5 overflow-y-auto"
      >
        <div className="tac-panel-light w-full max-w-md rounded-[5px] overflow-hidden text-[#0f1722]">
          <div className="flex items-center justify-between gap-2 border-b border-[#263547] bg-[#0f1722] px-4 py-3 text-[#f4f7fa]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-[#f4b942] text-[#0f1722]">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold leading-none">
                  Workshop
                </h2>
                <div className="mt-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]">
                  Optional PIN Setup
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close workshop"
              className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#263547] bg-[#16212e] text-[#f4f7fa] hover:border-[#f4b942] hover:text-[#f4b942] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!pinInput.trim()) {
                setPinError('Enter a PIN first, or choose "Skip PIN".');
                return;
              }
              await setWorkshopPin(pinInput);
              setPinInput('');
              setPinError(null);
              setSessionUnlocked(true);
            }}
            className="p-4 sm:p-5 space-y-4 bg-[#f4f7fa]"
          >
            <p className="text-xs sm:text-sm leading-relaxed text-[#334155]">
              Welcome to the hidden <strong>Workshop</strong>. You can set an optional PIN to keep casual taps out.
            </p>
            <div className="rounded-[4px] border border-[#d98218]/40 bg-[#fef7e6] px-3 py-2 text-xs font-medium text-[#78350f]">
              <strong>Note:</strong> This PIN is only a local convenience lock, not security.
            </div>

            <div>
              <label
                htmlFor="workshop-setup-pin"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0f1722]"
              >
                Optional PIN
              </label>
              <input
                id="workshop-setup-pin"
                type="password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(null);
                }}
                placeholder="Enter a PIN (e.g. 1234)"
                className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-2 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
              />
              <FieldError message={pinError ?? undefined} />
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-4 py-2 text-xs font-extrabold text-[#0f1722] cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                <span>Set PIN & Open</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await markPinSetupSkipped();
                  setPinInput('');
                  setPinError(null);
                  setSessionUnlocked(true);
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[4px] border border-[#94a8be] bg-white hover:bg-[#e6ecf2] px-4 py-2 text-xs font-extrabold text-[#0f1722] cursor-pointer"
              >
                Skip PIN
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (workshop.pinHash && !sessionUnlocked) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Unlock Workshop"
        className="fixed inset-0 z-[80] flex items-center justify-center bg-[#090e15]/88 p-3 sm:p-5 overflow-y-auto"
      >
        <div className="tac-panel-light w-full max-w-sm rounded-[5px] overflow-hidden text-[#0f1722]">
          <div className="flex items-center justify-between gap-2 border-b border-[#263547] bg-[#0f1722] px-4 py-3 text-[#f4f7fa]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-[#16212e] border border-[#38bdf8] text-[#38bdf8]">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold leading-none">
                  Workshop Locked
                </h2>
                <div className="mt-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#9bb0c4]">
                  Convenience Lock
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close workshop"
              className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#263547] bg-[#16212e] text-[#f4f7fa] hover:border-[#f4b942] hover:text-[#f4b942] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!verifyPin(pinInput)) {
                setPinError('Incorrect PIN.');
                return;
              }
              setPinInput('');
              setPinError(null);
              setSessionUnlocked(true);
            }}
            className="p-4 sm:p-5 space-y-4 bg-[#f4f7fa]"
          >
            <div>
              <label
                htmlFor="workshop-unlock-pin"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0f1722]"
              >
                Enter Workshop PIN
              </label>
              <input
                id="workshop-unlock-pin"
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(null);
                }}
                placeholder="PIN"
                className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-2 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
              />
              <FieldError message={pinError ?? undefined} />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-4 py-2 text-xs font-extrabold text-[#0f1722] cursor-pointer"
              >
                Unlock
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[#94a8be] bg-white hover:bg-[#e6ecf2] px-4 py-2 text-xs font-extrabold text-[#0f1722] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const activeHeroEdited = isHeroEdited(selectedHeroId, workshop.overrides);
  const activeSkillEdited = isSkillEdited(selectedSkillId, workshop.overrides);
  const activeEnemyEdited = isEnemyEdited(selectedEnemyId, workshop.overrides);
  const activeArtifactEdited = isArtifactEdited(selectedArtifactId, workshop.overrides);
  const currentItemEdited =
    tab === 'HEROES'
      ? activeHeroEdited
      : tab === 'SKILLS'
      ? activeSkillEdited
      : tab === 'ENEMIES'
      ? activeEnemyEdited
      : activeArtifactEdited;

  const selectedHeroMeta = getEffectiveHero(selectedHeroId);
  const selectedSkillRec = baseSkills.find((r) => r.ability.id === selectedSkillId);
  const selectedEnemyMeta = getEffectiveEnemy(selectedEnemyId);
  const selectedArtifactMeta = getEffectiveArtifactById(selectedArtifactId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Workshop Data Editor"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#090e15]/88 p-1.5 sm:p-4 overflow-x-hidden"
    >
      <div className="tac-panel-light relative flex h-full max-h-[96vh] w-full max-w-[1060px] flex-col overflow-hidden rounded-[5px] text-[#0f1722]">
        {/* Obsidian Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263547] bg-[#0f1722] px-3 py-2.5 sm:px-5 sm:py-3 text-[#f4f7fa]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#f4b942] text-[#0f1722]">
              <Wrench className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base sm:text-xl font-extrabold leading-none">
                  Workshop
                </h2>
                <span className="rounded-[2px] bg-[#16212e] border border-[#38bdf8]/40 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#38bdf8] tabular-nums">
                  {totalOverrides} Edit{totalOverrides === 1 ? '' : 's'}
                </span>
              </div>
              <div className="mt-1 text-[10.5px] sm:text-xs text-[#9bb0c4] truncate">
                Overrides apply from your next new run
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowPinManager((v) => !v)}
              className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1 rounded-[4px] border border-[#263547] bg-[#16212e] px-2.5 py-1.5 text-xs font-bold text-[#dce5ef] hover:border-[#38bdf8] hover:text-[#f4f7fa] cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span>{workshop.pinHash ? 'PIN On' : 'Set PIN'}</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1 rounded-[4px] border border-[#263547] bg-[#16212e] px-2.5 py-1.5 text-xs font-bold text-[#dce5ef] hover:border-[#38bdf8] hover:text-[#f4f7fa] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span>Export JSON</span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              aria-label="Import Workshop JSON"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1 rounded-[4px] border border-[#263547] bg-[#16212e] px-2.5 py-1.5 text-xs font-bold text-[#dce5ef] hover:border-[#38bdf8] hover:text-[#f4f7fa] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#f4b942]" />
              <span>Import JSON</span>
            </button>

            {confirmResetAll ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1 rounded-[4px] border border-[#f87171] bg-[#b91c1c] px-2.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#dc2626] cursor-pointer"
                >
                  Confirm Reset All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] items-center rounded-[4px] border border-[#263547] bg-[#16212e] px-2 py-1.5 text-xs font-bold text-[#dce5ef] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={totalOverrides === 0}
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1 rounded-[4px] border border-[#263547] bg-[#16212e] px-2.5 py-1.5 text-xs font-bold text-[#fca5a5] hover:border-[#f87171] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset All</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close workshop"
              className="flex min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] items-center justify-center rounded-[4px] border border-[#263547] bg-[#16212e] text-[#f4f7fa] hover:border-[#f4b942] hover:text-[#f4b942] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Optional PIN Management Strip */}
        {showPinManager && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c5d1de] bg-[#fef7e6] px-3 py-2 sm:px-5 text-xs text-[#2d1e07]">
            <div className="font-semibold">
              Convenience lock only (stored in IndexedDB, not cryptographic security).
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="password"
                value={newPinDraft}
                onChange={(e) => setNewPinDraft(e.target.value)}
                placeholder={workshop.pinHash ? 'New PIN' : 'Enter PIN'}
                aria-label="New Workshop PIN"
                className="min-h-[40px] w-36 rounded-[3px] border border-[#94a8be] bg-white px-2.5 py-1 text-xs font-bold text-[#0f1722]"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newPinDraft.trim()) return;
                  await setWorkshopPin(newPinDraft);
                  setNewPinDraft('');
                  setShowPinManager(false);
                  setBanner({ kind: 'success', text: 'Workshop convenience PIN saved.' });
                }}
                className="min-h-[40px] rounded-[3px] border border-[#0f1722] bg-[#f4b942] px-3 py-1 text-xs font-extrabold text-[#0f1722] cursor-pointer"
              >
                Save PIN
              </button>
              {workshop.pinHash && (
                <button
                  type="button"
                  onClick={async () => {
                    await clearWorkshopPin();
                    setShowPinManager(false);
                    setBanner({ kind: 'success', text: 'Workshop PIN removed.' });
                  }}
                  className="min-h-[40px] rounded-[3px] border border-[#94a8be] bg-white px-3 py-1 text-xs font-extrabold text-[#b91c1c] cursor-pointer"
                >
                  Remove PIN
                </button>
              )}
            </div>
          </div>
        )}

        {/* Rule Isolation + Feedback Banner */}
        {banner && (
          <div
            role="status"
            className={`flex items-center justify-between gap-2 border-b px-3 py-2 sm:px-5 text-xs font-bold ${
              banner.kind === 'error'
                ? 'border-[#fca5a5] bg-[#fee2e2] text-[#991b1b]'
                : 'border-[#6ee7b7] bg-[#ecfdf5] text-[#065f46]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {banner.kind === 'error' ? (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              ) : (
                <Check className="h-4 w-4 shrink-0" />
              )}
              <span className="break-words">{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss message"
              className="shrink-0 p-1 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Category Tabs (4 Columns Fit 360px Cleanly) */}
        <div
          role="tablist"
          aria-label="Workshop categories"
          className="grid grid-cols-4 gap-1.5 border-b border-[#c5d1de] bg-[#16212e] px-2.5 py-2 sm:px-5"
        >
          {(
            [
              { id: 'HEROES', label: 'Heroes', count: baseHeroes.length },
              { id: 'SKILLS', label: 'Skills', count: baseSkills.length },
              { id: 'ENEMIES', label: 'Enemies', count: baseEnemies.length },
              { id: 'ARTIFACTS', label: 'Artifacts', count: baseArtifacts.length },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTab(item.id)}
                className={`flex min-h-[44px] flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-[3px] border px-1 py-1 text-[11px] sm:text-xs font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#f4b942] bg-[#f4b942] text-[#0f1722]'
                    : 'border-[#263547] bg-[#101822] text-[#dce5ef] hover:border-[#38bdf8]'
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span className="font-mono text-[10px] opacity-80 tabular-nums">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Split Master-Detail Body (Single Pane on Mobile <= lg, Split on Desktop) */}
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 overflow-hidden bg-[#e6ecf2]">
          {/* Left Master List */}
          <div
            className={`lg:col-span-4 flex flex-col min-h-0 border-r border-[#c5d1de] bg-[#f4f7fa] ${
              mobileShowEditor ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="border-b border-[#c5d1de] p-2.5 sm:p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${tab.toLowerCase()}...`}
                  aria-label="Search Workshop items"
                  className="min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white pl-8 pr-3 py-1.5 text-xs sm:text-sm font-medium text-[#0f1722] placeholder:text-[#64748b] focus:border-[#0ea5e9] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {tab === 'HEROES' &&
                filteredHeroes.map((h) => {
                  const eff = getEffectiveHero(h.id);
                  const edited = isHeroEdited(h.id, workshop.overrides);
                  const selected = h.id === selectedHeroId;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => selectHero(h.id)}
                      className={`flex min-h-[56px] w-full items-center justify-between gap-2 rounded-[4px] border p-2 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0ea5e9] bg-[#0f1722] text-[#f4f7fa]'
                          : 'border-[#c5d1de] bg-white hover:border-[#0ea5e9] text-[#0f1722]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-10 w-8 shrink-0 overflow-hidden rounded-[3px] border border-[#94a8be] bg-[#f4ebd3]">
                          <HeroPortrait heroId={h.id} fit="contain" className="h-full w-full" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-xs sm:text-sm font-extrabold truncate">
                            {eff.name}
                          </div>
                          <div
                            className={`text-[10.5px] truncate ${
                              selected ? 'text-[#9bb0c4]' : 'text-[#4b5c6e]'
                            }`}
                          >
                            {eff.title} · HP {eff.maxHp} · {eff.maxEnergy} EP
                          </div>
                        </div>
                      </div>
                      {edited && (
                        <span className="shrink-0 rounded-[2px] bg-[#f4b942] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold uppercase text-[#0f1722]">
                          Edited
                        </span>
                      )}
                    </button>
                  );
                })}

              {tab === 'SKILLS' &&
                filteredSkills.map((rec) => {
                  const eff = getEffectiveSkillById(rec.ability.id) ?? rec.ability;
                  const edited = isSkillEdited(rec.ability.id, workshop.overrides);
                  const selected = rec.ability.id === selectedSkillId;
                  const meta = ELEMENT_META[eff.element];
                  return (
                    <button
                      key={rec.ability.id}
                      type="button"
                      onClick={() => selectSkill(rec.ability.id)}
                      className={`flex min-h-[54px] w-full items-center justify-between gap-2 rounded-[4px] border p-2 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0ea5e9] bg-[#0f1722] text-[#f4f7fa]'
                          : 'border-[#c5d1de] bg-white hover:border-[#0ea5e9] text-[#0f1722]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-[#0f1722]/30"
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                        >
                          <ElementIcon element={eff.element} className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-display text-xs sm:text-sm font-extrabold truncate">
                            {eff.name}
                          </div>
                          <div
                            className={`text-[10.5px] truncate font-mono tabular-nums ${
                              selected ? 'text-[#9bb0c4]' : 'text-[#4b5c6e]'
                            }`}
                          >
                            {eff.cost} EP · {eff.damage} dmg · {rec.groupLabel}
                          </div>
                        </div>
                      </div>
                      {edited && (
                        <span className="shrink-0 rounded-[2px] bg-[#f4b942] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold uppercase text-[#0f1722]">
                          Edited
                        </span>
                      )}
                    </button>
                  );
                })}

              {tab === 'ENEMIES' &&
                filteredEnemies.map((e) => {
                  const eff = getEffectiveEnemy(e.id) ?? e;
                  const edited = isEnemyEdited(e.id, workshop.overrides);
                  const selected = e.id === selectedEnemyId;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => selectEnemy(e.id)}
                      className={`flex min-h-[56px] w-full items-center justify-between gap-2 rounded-[4px] border p-2 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0ea5e9] bg-[#0f1722] text-[#f4f7fa]'
                          : 'border-[#c5d1de] bg-white hover:border-[#0ea5e9] text-[#0f1722]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-10 w-8 shrink-0 overflow-hidden rounded-[3px] border border-[#263547] bg-[#16212e]">
                          <EnemyIllustration artId={e.artId} className="h-full w-full" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-xs sm:text-sm font-extrabold truncate">
                            {eff.name}
                          </div>
                          <div
                            className={`text-[10.5px] truncate font-mono tabular-nums ${
                              selected ? 'text-[#9bb0c4]' : 'text-[#4b5c6e]'
                            }`}
                          >
                            HP {eff.maxHp} · {ELEMENT_META[eff.weakness].label} · Break {eff.breakMax}
                          </div>
                        </div>
                      </div>
                      {edited && (
                        <span className="shrink-0 rounded-[2px] bg-[#f4b942] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold uppercase text-[#0f1722]">
                          Edited
                        </span>
                      )}
                    </button>
                  );
                })}

              {tab === 'ARTIFACTS' &&
                filteredArtifacts.map((a) => {
                  const eff = getEffectiveArtifactById(a.id);
                  const edited = isArtifactEdited(a.id, workshop.overrides);
                  const selected = a.id === selectedArtifactId;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => selectArtifact(a.id)}
                      className={`flex min-h-[54px] w-full items-center justify-between gap-2 rounded-[4px] border p-2 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0ea5e9] bg-[#0f1722] text-[#f4f7fa]'
                          : 'border-[#c5d1de] bg-white hover:border-[#0ea5e9] text-[#0f1722]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#0f1722] text-[#f8fafc]"
                          style={{ backgroundColor: eff.tint }}
                        >
                          <ArtifactIcon icon={eff.icon} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-xs sm:text-sm font-extrabold truncate">
                            {eff.name}
                          </div>
                          <div
                            className={`text-[10.5px] truncate ${
                              selected ? 'text-[#9bb0c4]' : 'text-[#4b5c6e]'
                            }`}
                          >
                            {eff.summary}
                          </div>
                        </div>
                      </div>
                      {edited && (
                        <span className="shrink-0 rounded-[2px] bg-[#f4b942] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold uppercase text-[#0f1722]">
                          Edited
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Right Detail Editor Form */}
          <div
            className={`lg:col-span-8 flex flex-col min-h-0 overflow-y-auto p-3 sm:p-5 bg-white ${
              mobileShowEditor ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#e6ecf2] pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowEditor(false)}
                  className="lg:hidden inline-flex min-h-[44px] items-center gap-1 rounded-[4px] border border-[#c5d1de] bg-[#f4f7fa] px-2.5 py-1.5 text-xs font-extrabold text-[#0f1722] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>List</span>
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0f1722] truncate">
                      {tab === 'HEROES' && selectedHeroMeta.name}
                      {tab === 'SKILLS' &&
                        (getEffectiveSkillById(selectedSkillId)?.name ?? selectedSkillId)}
                      {tab === 'ENEMIES' && (selectedEnemyMeta?.name ?? selectedEnemyId)}
                      {tab === 'ARTIFACTS' && selectedArtifactMeta.name}
                    </h3>
                    {currentItemEdited && (
                      <span className="rounded-[2px] bg-[#f4b942] px-1.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#0f1722]">
                        Edited
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[10.5px] text-[#64748b] truncate">
                    ID:{' '}
                    {tab === 'HEROES'
                      ? selectedHeroId
                      : tab === 'SKILLS'
                      ? `${selectedSkillId} · ${selectedSkillRec?.groupLabel ?? ''}`
                      : tab === 'ENEMIES'
                      ? `${selectedEnemyId} · ${selectedEnemyMeta?.tier ?? ''}`
                      : selectedArtifactId}
                  </div>
                </div>
              </div>

              {currentItemEdited && (
                <button
                  type="button"
                  onClick={handleResetCurrent}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-1.5 text-xs font-extrabold text-[#b91c1c] hover:bg-[#fee2e2] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSaveCurrent} className="space-y-4">
              {displayedErrors._rule && <FieldError message={displayedErrors._rule} />}

              {tab === 'HEROES' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Name
                      </label>
                      <input
                        type="text"
                        value={heroDraft.name}
                        onChange={(e) => {
                          setHeroDraft((d) => ({ ...d, name: e.target.value }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.name} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Title
                      </label>
                      <input
                        type="text"
                        value={heroDraft.title}
                        onChange={(e) => {
                          setHeroDraft((d) => ({ ...d, title: e.target.value }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.title} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        HP (Min 1)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(heroDraft.maxHp) ? '' : heroDraft.maxHp}
                        onChange={(e) => {
                          setHeroDraft((d) => ({ ...d, maxHp: parseNumInput(e.target.value) }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.maxHp} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        EP (Min 1)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(heroDraft.maxEnergy) ? '' : heroDraft.maxEnergy}
                        onChange={(e) => {
                          setHeroDraft((d) => ({
                            ...d,
                            maxEnergy: parseNumInput(e.target.value),
                          }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.maxEnergy} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Guard Block (Min 0)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(heroDraft.guardBlock) ? '' : heroDraft.guardBlock}
                        onChange={(e) => {
                          setHeroDraft((d) => ({
                            ...d,
                            guardBlock: parseNumInput(e.target.value),
                          }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.guardBlock} />
                    </div>
                  </div>

                  <CardArtEditor
                    key={`hero-art-${selectedHeroId}`}
                    kind="hero"
                    targetId={selectedHeroId}
                    appliedImage={getCustomHeroImage(selectedHeroId)}
                    onApply={(img) => saveHeroImageOverride(selectedHeroId, img)}
                    onRevert={() => revertHeroImageOverride(selectedHeroId)}
                  />
                </>
              )}

              {tab === 'SKILLS' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Skill Name
                      </label>
                      <input
                        type="text"
                        value={skillDraft.name}
                        onChange={(e) => {
                          setSkillDraft((d) => ({ ...d, name: e.target.value }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.name} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Element
                      </label>
                      <select
                        value={skillDraft.element}
                        onChange={(e) => {
                          setSkillDraft((d) => ({
                            ...d,
                            element: e.target.value as ElementType,
                          }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
                      >
                        {ALL_ELEMENTS.map((el) => (
                          <option key={el} value={el}>
                            {ELEMENT_META[el].label} ({el})
                          </option>
                        ))}
                      </select>
                      <FieldError message={displayedErrors.element} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Cost EP (Min 1)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(skillDraft.cost) ? '' : skillDraft.cost}
                        onChange={(e) => {
                          setSkillDraft((d) => ({ ...d, cost: parseNumInput(e.target.value) }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.cost} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Damage (Min 0)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(skillDraft.damage) ? '' : skillDraft.damage}
                        onChange={(e) => {
                          setSkillDraft((d) => ({ ...d, damage: parseNumInput(e.target.value) }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.damage} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Block (Min 0)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(skillDraft.bonusBlock) ? '' : skillDraft.bonusBlock}
                        onChange={(e) => {
                          setSkillDraft((d) => ({
                            ...d,
                            bonusBlock: parseNumInput(e.target.value),
                          }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.bonusBlock} />
                    </div>
                  </div>

                  {/* Status Stacks (Validated Against Status Caps) */}
                  <div className="rounded-[4px] border border-[#c5d1de] bg-[#f4f7fa] p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0f1722]">
                      <Sparkles className="h-3.5 w-3.5 text-[#0ea5e9]" />
                      <span>Status Stacks Applied (Enforced Caps)</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {STATUSES.map((st) => {
                        const val = skillDraft.applyStatuses[st.id] ?? 0;
                        const err = displayedErrors[`status_${st.id}`];
                        return (
                          <div key={st.id}>
                            <label className="flex items-center justify-between text-[11px] font-extrabold text-[#0f1722]">
                              <span>{st.name}</span>
                              <span className="font-mono text-[10px] text-[#4b5c6e] tabular-nums">
                                Max {STATUS_BY_ID[st.id].maxStacks}
                              </span>
                            </label>
                            <input
                              type="number"
                              value={Number.isNaN(val) ? '' : val}
                              onChange={(e) => {
                                const parsed = parseNumInput(e.target.value);
                                setSkillDraft((d) => ({
                                  ...d,
                                  applyStatuses: {
                                    ...d.applyStatuses,
                                    [st.id as StatusId]: parsed,
                                  },
                                }));
                                setSaveErrors({});
                              }}
                              className="mt-1 min-h-[42px] w-full rounded-[4px] border border-[#94a8be] bg-white px-2.5 py-1 font-mono text-xs sm:text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                            />
                            <FieldError message={err} />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rule-Protected Economy Guards (Must Stay 0) */}
                  <div className="rounded-[4px] border border-[#c5d1de] bg-[#f8fafc] p-3">
                    <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#4b5c6e]">
                      Rule-Protected Economy Fields (Must Be 0)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0f1722]">
                          EP Refund
                        </label>
                        <input
                          type="number"
                          value={Number.isNaN(skillDraft.refundEp) ? '' : skillDraft.refundEp}
                          onChange={(e) => {
                            setSkillDraft((d) => ({
                              ...d,
                              refundEp: parseNumInput(e.target.value),
                            }));
                            setSaveErrors({});
                          }}
                          className="mt-1 min-h-[42px] w-full rounded-[4px] border border-[#94a8be] bg-white px-2.5 py-1 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                        />
                        <FieldError message={displayedErrors.refundEp} />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0f1722]">
                          Free Actions Granted
                        </label>
                        <input
                          type="number"
                          value={
                            Number.isNaN(skillDraft.grantFreeAction)
                              ? ''
                              : skillDraft.grantFreeAction
                          }
                          onChange={(e) => {
                            setSkillDraft((d) => ({
                              ...d,
                              grantFreeAction: parseNumInput(e.target.value),
                            }));
                            setSaveErrors({});
                          }}
                          className="mt-1 min-h-[42px] w-full rounded-[4px] border border-[#94a8be] bg-white px-2.5 py-1 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                        />
                        <FieldError message={displayedErrors.grantFreeAction} />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {tab === 'ENEMIES' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Base HP (Min 1)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(enemyDraft.maxHp) ? '' : enemyDraft.maxHp}
                        onChange={(e) => {
                          setEnemyDraft((d) => ({ ...d, maxHp: parseNumInput(e.target.value) }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.maxHp} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Weakness
                      </label>
                      <select
                        value={enemyDraft.weakness}
                        onChange={(e) => {
                          setEnemyDraft((d) => ({
                            ...d,
                            weakness: e.target.value as ElementType,
                          }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
                      >
                        {ALL_ELEMENTS.map((el) => (
                          <option key={el} value={el}>
                            {ELEMENT_META[el].label} ({el})
                          </option>
                        ))}
                      </select>
                      <FieldError message={displayedErrors.weakness} />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#0f1722]">
                        Break Pips (Min 1)
                      </label>
                      <input
                        type="number"
                        value={Number.isNaN(enemyDraft.breakMax) ? '' : enemyDraft.breakMax}
                        onChange={(e) => {
                          setEnemyDraft((d) => ({
                            ...d,
                            breakMax: parseNumInput(e.target.value),
                          }));
                          setSaveErrors({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0f1722] tabular-nums focus:border-[#0ea5e9] focus:outline-none"
                      />
                      <FieldError message={displayedErrors.breakMax} />
                    </div>
                  </div>

                  {/* Per-Intent Damage / Hits / Block */}
                  <div className="rounded-[4px] border border-[#c5d1de] bg-[#f4f7fa] p-3 space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f1722]">
                      Attack & Defense Intents
                    </div>

                    {enemyDraft.intents.map((intent, idx) => (
                      <div
                        key={`${selectedEnemyId}-intent-${idx}`}
                        className="rounded-[4px] border border-[#c5d1de] bg-white p-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-xs sm:text-sm font-extrabold text-[#0f1722]">
                            {idx + 1}. {intent.label}
                          </span>
                          <span className="rounded-[2px] bg-[#0f1722] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#38bdf8]">
                            {intent.kind}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-bold text-[#4b5c6e]">
                              Damage {!intent.hasDamage && '(None)'}
                            </label>
                            <input
                              type="number"
                              disabled={!intent.hasDamage}
                              value={
                                !intent.hasDamage
                                  ? 0
                                  : Number.isNaN(intent.damage)
                                  ? ''
                                  : intent.damage
                              }
                              onChange={(e) => {
                                const val = parseNumInput(e.target.value);
                                setEnemyDraft((d) => ({
                                  ...d,
                                  intents: d.intents.map((it, i) =>
                                    i === idx ? { ...it, damage: val } : it
                                  ),
                                }));
                                setSaveErrors({});
                              }}
                              className="mt-1 min-h-[42px] w-full rounded-[4px] border border-[#94a8be] bg-white px-2.5 py-1 font-mono text-xs sm:text-sm font-bold text-[#0f1722] tabular-nums disabled:bg-[#e6ecf2] disabled:text-[#64748b]"
                            />
                            <FieldError message={displayedErrors[`intent_${idx}_damage`]} />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#4b5c6e]">
                              Hits (Min 1)
                            </label>
                            <input
                              type="number"
                              disabled={!intent.hasDamage}
                              value={
                                !intent.hasDamage
                                  ? 1
                                  : Number.isNaN(intent.hits)
                                  ? ''
                                  : intent.hits
                              }
                              onChange={(e) => {
                                const val = parseNumInput(e.target.value);
                                setEnemyDraft((d) => ({
                                  ...d,
                                  intents: d.intents.map((it, i) =>
                                    i === idx
                                      ? { ...it, hits: val, hasHits: true }
                                      : it
                                  ),
                                }));
                                setSaveErrors({});
                              }}
                              className="mt-1 min-h-[42px] w-full rounded-[4px] border border-[#94a8be] bg-white px-2.5 py-1 font-mono text-xs sm:text-sm font-bold text-[#0f1722] tabular-nums disabled:bg-[#e6ecf2] disabled:text-[#64748b]"
                            />
                            <FieldError message={displayedErrors[`intent_${idx}_hits`]} />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#4b5c6e]">
                              Block (Min 0)
                            </label>
                            <input
                              type="number"
                              value={Number.isNaN(intent.block) ? '' : intent.block}
                              onChange={(e) => {
                                const val = parseNumInput(e.target.value);
                                setEnemyDraft((d) => ({
                                  ...d,
                                  intents: d.intents.map((it, i) =>
                                    i === idx
                                      ? { ...it, block: val, hasBlock: true }
                                      : it
                                  ),
                                }));
                                setSaveErrors({});
                              }}
                              className="mt-1 min-h-[42px] w-full rounded-[4px] border border-[#94a8be] bg-white px-2.5 py-1 font-mono text-xs sm:text-sm font-bold text-[#0f1722] tabular-nums"
                            />
                            <FieldError message={displayedErrors[`intent_${idx}_block`]} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <CardArtEditor
                    key={`enemy-art-${selectedEnemyId}`}
                    kind="enemy"
                    targetId={selectedEnemyMeta?.artId ?? selectedEnemyId}
                    appliedImage={getCustomEnemyImage(
                      selectedEnemyMeta?.artId ?? selectedEnemyId
                    )}
                    onApply={(img) =>
                      saveEnemyImageOverride(
                        selectedEnemyMeta?.artId ?? selectedEnemyId,
                        img
                      )
                    }
                    onRevert={() =>
                      revertEnemyImageOverride(
                        selectedEnemyMeta?.artId ?? selectedEnemyId
                      )
                    }
                  />
                </>
              )}

              {tab === 'ARTIFACTS' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-extrabold text-[#0f1722]">
                      Artifact Name
                    </label>
                    <input
                      type="text"
                      value={artifactDraft.name}
                      onChange={(e) => {
                        setArtifactDraft((d) => ({ ...d, name: e.target.value }));
                        setSaveErrors({});
                      }}
                      className="mt-1 min-h-[44px] w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-1.5 text-sm font-bold text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
                    />
                    <FieldError message={displayedErrors.name} />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#0f1722]">
                      Description Summary
                    </label>
                    <textarea
                      rows={3}
                      value={artifactDraft.summary}
                      onChange={(e) => {
                        setArtifactDraft((d) => ({ ...d, summary: e.target.value }));
                        setSaveErrors({});
                      }}
                      className="mt-1 w-full rounded-[4px] border border-[#94a8be] bg-white px-3 py-2 text-sm font-medium text-[#0f1722] focus:border-[#0ea5e9] focus:outline-none"
                    />
                    <FieldError message={displayedErrors.summary} />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#e6ecf2] pt-3">
                <button
                  type="submit"
                  disabled={hasAnyError}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-6 py-2 text-xs sm:text-sm font-extrabold text-[#0f1722] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
