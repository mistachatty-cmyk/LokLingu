import { catalogLanguageTotal, normalizeLanguagesData } from '@/lib/catalog-metadata';
import { COUNT_START_KEY } from '@/lib/number-words';
import { UpdaterGlyph } from '@/components/updater-glyph';
import { useLokUpdater } from '@/hooks/use-lok-updater';
import { LokLinguMarkFx } from '@/components/lok-lingu-mark-fx';
import { LearningDock } from '@/components/learning-dock';
import { getExperience, setExperience, type Experience } from '@/lib/experience';
import { ExperiencePicker } from '@/components/experience-picker';
import { useEffect, useRef, useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import { getGetLanguagesQueryKey, useGetLanguages } from '@workspace/api-client-react';
import { WORD_API_ENABLED } from '@/lib/word-api';
import { useUser } from '../hooks/use-user';
import { localProfileId } from '@/lib/local-profile';
import { useTheme, type Theme } from '../hooks/use-theme';
import { useToast } from '../hooks/use-toast';
import {
  ChevronDown,
  ChevronUp,
  Coins,
  Play,
  Settings,
  Palette,
  X,
  Check,
  Mic,
  Pencil,
  ListMusic,
  AlertTriangle,
  Sparkles,
  Backpack,
  Bug,
  Map as MapIcon,
  User as UserIcon,
  Heart as HeartIcon,
  Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { GlitchText } from '@/components/glitch-text';
import { FontPicker } from '@/components/font-picker';
import { SavePanel } from '@/components/save-panel';
import { WaitlistDialog } from '@/components/waitlist-dialog';
import { VaultExplainer } from '@/components/vault-explainer';
import { DevSettings } from '@/components/dev-settings';
import { announceSeasonChange } from '@/components/season-layer';
import {
  SEASONS,
  activeSeason,
  isSeasonEnabled,
  setSeasonEnabled,
  seasonsInGame,
  setSeasonsInGame,
  getSeasonMode,
  setSeasonMode,
  pinSeason,
  getIntensity,
  setIntensity,
  ownsSeason,
  type SeasonIntensity,
} from '@/lib/seasons';

import { getCoverage, coverageOpacity, coverageSymbol } from '@/lib/word-coverage';
import { detectCapabilities } from '@/lib/speech/capabilities';
import { isDevMode, setDevMode } from '@/lib/dev-mode';
import { useSettings, type ResponseSpeed } from '@/hooks/use-settings';
import { onboardingComplete } from '@/lib/onboarding-status';
import { OnboardingPage } from './onboarding';

/**
 * A category button that tells the truth about how complete its word list
 * is: thin lists recede in opacity and carry a small mark, and tapping one
 * pulses and surfaces a one-line note rather than silently dropping the
 * player into an eight-word category.
 */
function CategoryChip({
  category,
  language,
  selected,
  onSelect,
  onNote,
}: {
  category: string;
  language: string;
  selected: boolean;
  onSelect: () => void;
  onNote: (note: string | null) => void;
}) {
  const info = useMemo(() => getCoverage(language, category), [language, category]);
  const reduce = useReducedMotion();
  const [pulse, setPulse] = useState(0);
  const symbol = coverageSymbol(info.coverage);

  const handleClick = () => {
    onSelect();
    setPulse((n) => n + 1);
    onNote(`${info.label} — ${info.note}`);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label={`${category.replace(/_/g," ")} — ${info.infinite ? "endless counting" : `${info.count} entries`}`}
      title={info.note}
      animate={reduce || !pulse ? {} : { scale: [1, 0.94, 1.03, 1] }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      style={{ opacity: selected ? 1 : coverageOpacity(info.coverage) }}
      className={`relative px-2 py-2 rounded-lg border text-xs font-bold capitalize transition-all ${
        selected
          ? 'border-primary bg-primary/15 text-primary'
          : 'border-border hover:border-primary/30 text-muted-foreground hover:text-foreground'
      }`}
    >
      {category.replace(/_/g, " ")}
      <span className="block text-[9px] tabular-nums normal-case opacity-80" aria-hidden>{info.infinite ? "∞ counting" : `${info.count} entries`}</span>
      {symbol && (
        <span
          aria-hidden="true"
          className="absolute right-1 top-0.5 text-[9px] leading-none text-amber-400"
        >
          {symbol}
        </span>
      )}
    </motion.button>
  );
}

export default function Home() {
  const updater = useLokUpdater();
  const [, setLocation] = useLocation();
  const { username, userId, saveUser } = useUser();
  const { theme } = useTheme();
  const { toast } = useToast();

  const [localUsername, setLocalUsername] = useState(username || '');
  const [language, setLanguage] = useState(() => localStorage.getItem('lok-lingu-lang') || 'es');
  const [category, setCategory] = useState(
    () => localStorage.getItem('lok-lingu-cat') || 'numbers',
  );
  const [mode, setMode] = useState<'voice' | 'draw'>(
    () => (localStorage.getItem('lok-lingu-mode') as 'voice' | 'draw') || 'voice',
  );
  const [voiceExperience, setVoiceExperience] = useState<Experience>(() => getExperience('voice'));
  const [drawExperience, setDrawExperience] = useState<Experience>(() => getExperience('draw'));
  const [showWaitlist, setShowWaitlist] = useState(false);
  const [navStyle, setNavStyle] = useState<'classic' | 'morphic'>(
    () => (localStorage.getItem('lok-lingu-nav-style') as 'classic' | 'morphic') || 'classic',
  );
  const [showOptions, setShowOptions] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [coverageNote, setCoverageNote] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(
    () => localStorage.getItem('lok-lingu-show-translation') !== 'false',
  );
  const [showFonts, setShowFonts] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [seasonOn, setSeasonOn] = useState(isSeasonEnabled);
  const [seasonInPlay, setSeasonInPlay] = useState(seasonsInGame);
  const [seasonMode, setSeasonModeState] = useState(getSeasonMode);
  const [seasonId, setSeasonId] = useState(() => activeSeason().id);
  const [seasonIntensity, setSeasonIntensityState] = useState<SeasonIntensity>(getIntensity);
  const [devMode, setDevModeState] = useState(isDevMode);
  const { responseSpeed, heartsMode, set: setSetting } = useSettings();
  const usernameInputRef = useRef<HTMLInputElement>(null);

  const {
    data: apiLanguagesData,
    isLoading: isLoadingLanguages,
  } = useGetLanguages({ query: { enabled: WORD_API_ENABLED, queryKey: getGetLanguagesQueryKey() } });
  const languagesData = useMemo(() => normalizeLanguagesData(apiLanguagesData), [apiLanguagesData]);

  /**
   * The tour renders *over* home rather than navigating away to /onboarding.
   * As its own route there was nothing behind it, so the steps described a
   * screen the player couldn't see. Overlaid, the home screen shows through
   * the translucent backdrop while each step explains it.
   */
  const [showOnboarding, setShowOnboarding] = useState(() => !onboardingComplete());

  const selectedLang = languagesData.find((l) => l.code === language);
  const categories = selectedLang?.categories ?? ['numbers'];
  const selectedCoverage = getCoverage(language, category);

  useEffect(() => {
    if (categories.length && !categories.includes(category)) {
      setCategory(categories[0]);
    }
  }, [categories, category]);

  // Voice is only truly unavailable when neither the browser engine nor
  // WebAssembly (which powers the offline engine) is present.
  const speechUnsupported = useMemo(() => {
    const c = detectCapabilities();
    return !c.hasWebSpeech;
  }, []);

  const displayName = localUsername.trim() || 'Guest';
  // Themes that have dark backgrounds and use glow effects
  const LIGHT_THEMES: Theme[] = [
    'theme-arctic',
    'theme-sand',
    'theme-eink',
    'theme-typewriter',
    'theme-chalk',
  ];
  const isNeon = !LIGHT_THEMES.includes(theme);

  /**
   * A match needs a name — scores are meaningless on the leaderboard
   * without one. The old behaviour just slid the settings drawer open with
   * no explanation, which read as a bug. Now the requirement is stated up
   * front (the button itself says what it wants), the drawer opens *and*
   * focuses the field, and the input is marked invalid until it is filled.
   */
  const needsName = !localUsername.trim();

  const promptForName = () => {
    setNameError('Choose an optional local alias for your personal leaderboard.');
    setShowProfile(true);
    // Wait for the drawer's entrance transition before stealing focus,
    // otherwise the caret lands on an element that is still off-screen.
    window.setTimeout(() => usernameInputRef.current?.focus(), 320);
  };

  const handleStart = () => {
    setNameError(null);
    localStorage.removeItem(COUNT_START_KEY);
    localStorage.setItem('lok-lingu-lang', language);
    localStorage.setItem('lok-lingu-cat', category);
    localStorage.setItem('lok-lingu-mode', mode);

    const nameToSave = localUsername.trim();
    if (!nameToSave || (userId && nameToSave === username)) {
      setLocation(mode === 'voice' ? '/game' : '/draw');
      return;
    }
    const saved=saveUser(localProfileId(userId),nameToSave);
    if(!saved) toast({title:'Profile not saved',description:'Device storage is unavailable. You can still play as a guest.'});
    setLocation(mode === 'voice' ? '/game' : '/draw');
  };

  const handleSaveProfile = () => {
    const name=localUsername.trim();
    if(!name)return;
    if(!saveUser(localProfileId(userId),name)) toast({title:'Profile not saved',description:'Device storage is unavailable.'});
    else toast({title:'Local profile saved',description:'Your alias stays on this device.'});
  };

  return (
    <div className="relative min-h-[100dvh] flex flex-col overflow-hidden">
      {showOnboarding && (
        <OnboardingPage
          onDone={() => {
            setShowOnboarding(false);
            // The tour collects a name and a language; pick them up so the
            // home screen reflects the choices immediately.
            const saved = localStorage.getItem('lok-lingu-username');
            if (saved) setLocalUsername(saved);
            setLanguage(localStorage.getItem('lok-lingu-lang') || 'es');
          }}
        />
      )}

      {/* ── Profile Drawer overlay ───────────────────────────────────── */}
      <AnimatePresence>
        {showProfile && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setShowProfile(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 w-72 bg-card border-r border-border z-50 flex flex-col p-6 space-y-6"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black uppercase tracking-widest">Settings</h2>
                <button
                  onClick={() => setShowProfile(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Avatar */}
              <div className="flex flex-col items-center py-2 border-b border-border pb-6">
                <div className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center text-2xl font-black text-primary select-none mb-3">
                  {displayName[0]?.toUpperCase() ?? '?'}
                </div>
                <p className="font-bold">{displayName}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                  Player Profile
                </p>
              </div>

              {/* Settings list */}
              <div className="space-y-5 flex-1 overflow-y-auto">
                {/* Username */}
                <div className="space-y-2">
                  <label
                    htmlFor="player-alias"
                    className={`text-[10px] font-bold uppercase tracking-widest ${
                      nameError && needsName ? 'text-destructive' : 'text-muted-foreground'
                    }`}
                  >
                    Username{needsName && ' — required'}
                  </label>
                  <div className="flex space-x-2">
                    <Input
                      id="player-alias"
                      ref={usernameInputRef}
                      value={localUsername}
                      onChange={(e) => {
                        setLocalUsername(e.target.value);
                        if (e.target.value.trim()) setNameError(null);
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveProfile()}
                      placeholder="Enter your alias…"
                      maxLength={32}
                      aria-invalid={Boolean(nameError && needsName)}
                      className={`font-mono flex-1 ${
                        nameError && needsName ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <Button
                      size="sm"
                      onClick={handleSaveProfile}
                      disabled={!localUsername.trim() || localUsername.trim() === username}
                      className="px-3"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                  </div>
                  {nameError && needsName && (
                    <p className="text-[10px] leading-snug text-destructive">{nameError}</p>
                  )}
                </div>

                  {/* Inventory */}
                  <button
                    onClick={() => {
                      setShowProfile(false);
                      setLocation('/inventory');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                  >
                    <div className="flex items-center space-x-2">
                      <Backpack className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Inventory</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">Items</span>
                  </button>

                  {/* Appearance */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Appearance
                    </label>
                  <button
                    onClick={() => {
                      setShowProfile(false);
                      setLocation('/themes');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                  >
                    <div className="flex items-center space-x-2">
                      <Palette className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Theme Shop</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                      {theme.replace('theme-', '')}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      setShowProfile(false);
                      setLocation('/celebrations');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                  >
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Celebrations</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">🎉</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowProfile(false);
                      setLocation('/roadmap');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                  >
                    <div className="flex items-center space-x-2">
                      <MapIcon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Roadmap</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                      milestones
                    </span>
                  </button>
                </div>

                {/* Explains the two Vaults against the player's real level. */}
                <VaultExplainer />

                {/* Save / restore / cloud sync. */}
                <SavePanel userId={userId ?? null} />

                {/* Sits next to SavePanel deliberately: that's where a player
                    finds out cloud save isn't fully wired up yet, so it's the
                    moment the waitlist is actually relevant. Opt-in only —
                    nothing opens this on its own. */}
                <button
                  onClick={() => setShowWaitlist(true)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                >
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Join the waitlist</span>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                    pre-launch
                  </span>
                </button>

                {/* Default language */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Default Language
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {isLoadingLanguages ? (
                      <div className="col-span-2 text-xs text-muted-foreground py-2">Loading…</div>
                    ) : (
                      languagesData?.map((l) => (
                        <button
                          key={l.code}
                          onClick={() => {
                            setLanguage(l.code);
                            localStorage.setItem('lok-lingu-lang', l.code);
                          }}
                          className={`px-2 py-2 rounded-lg border text-xs font-bold transition-all ${
                            language === l.code
                              ? 'border-primary bg-primary/15 text-primary'
                              : 'border-border hover:border-primary/30 text-muted-foreground'
                          }`}
                        >
                          {l.name}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Category default */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Default Category
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      languagesData?.find((l) => l.code === language)?.categories ?? ['numbers']
                    ).map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setCategory(c);
                          localStorage.setItem('lok-lingu-cat', c);
                        }}
                        className={`px-2 py-2 rounded-lg border text-xs font-bold capitalize transition-all ${
                          category === c
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-border hover:border-primary/30 text-muted-foreground'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Settings page link */}
              <button
                onClick={() => {
                  setShowProfile(false);
                  setLocation('/settings');
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
              >
                <div className="flex items-center space-x-2">
                  <Settings className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Settings</span>
                </div>
                <span className="text-xs text-muted-foreground font-mono">Display &amp; Audio</span>
              </button>

              {/* Footer */}
              <div className="border-t border-border pt-4 mt-auto">
                <p className="text-[10px] text-muted-foreground">
                  Lok Lingu · Lock Services Ecosystem
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Top Bar ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        {/* Avatar + Username */}
        <button
          onClick={() => setShowProfile(true)}
          className="flex items-center space-x-2.5 group"
        >
          <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center font-black text-primary group-hover:border-primary transition-colors text-sm select-none">
            {displayName[0]?.toUpperCase() ?? '?'}
          </div>
          <div className="flex flex-col items-start">
            <span className="font-bold text-sm tracking-wide truncate max-w-[100px] leading-tight">
              {displayName}
            </span>
            <span className="text-[9px] text-muted-foreground uppercase tracking-widest leading-tight">
              Settings
            </span>
          </div>
        </button>

        {/* LOK Tokens */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            LOK Tokens
          </span>
          <div className="flex items-center space-x-1.5">
            <Coins className="w-4 h-4 text-primary" />
            <span className="font-mono font-black text-base leading-none">1,500</span>
          </div>
        </div>
      </div>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 space-y-10">
        {/* Logo + Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center space-y-3"
        >
          {/* Icon */}
          <div
            className={`w-20 h-20 rounded-2xl flex items-center justify-center border-2 border-primary/40 bg-primary/10 mb-1 ${isNeon ? 'shadow-[0_0_30px_rgba(0,229,255,0.25)]' : ''}`}
          >
            <LokLinguMarkFx className="w-16 h-16" />
          </div>
          {theme === 'theme-ultimate' ? (
            <GlitchText
              text="LOK LINGU"
              as="h1"
              className="text-5xl font-black tracking-tighter uppercase word-glow"
              delay={300}
              interval={60}
              glitchDuration={100}
            />
          ) : (
            <h1
              className={`text-5xl font-black tracking-tighter uppercase ${isNeon ? 'word-glow' : ''}`}
              style={{ fontFamily: 'var(--word-font)' }}
            >
              LOK LINGU
            </h1>
          )}
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-[0.2em]">
            Infinite Language Arcade
          </p>
        </motion.div>

        {/* Start + Options block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="w-full max-w-xs space-y-2"
        >
          <LearningDock mode={mode} onMode={setMode} navigate={(route) => {
            localStorage.setItem('lok-lingu-lang', language);
            localStorage.setItem('lok-lingu-cat', category);
            setLocation(route);
          }} unsupported={speechUnsupported} />

          <button type="button" onClick={()=>setLocation('/pal-studio')} className="group w-full flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-3 text-left transition-transform motion-safe:active:scale-[0.98]"><svg className="h-7 w-7 shrink-0 text-primary" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="16" cy="16" r="8" fill="currentColor" fillOpacity=".2"/><path d="M8.6 13C4 16 2 19 3.4 20.8c2 2.5 10 .6 17-3.4s11-8.600 8.600-10.800C27.600 5.300 24.600 5.800 22 7"/><path d="M26.5 23.500v4M24.500 25.500h4"/></svg><span className="flex-1 min-w-0"><span className="block text-sm font-black">Pal Studio</span><span className="block text-[11px] text-muted-foreground">Collect pals · play · unlock palettes</span></span><span className="rounded-full bg-primary/15 px-2 py-1 text-[10px] font-bold text-primary">NEW</span></button>

          <ExperiencePicker mode={mode} value={mode === 'voice' ? voiceExperience : drawExperience}
            onChange={(value) => {
              setExperience(mode, value);
              if (mode === 'voice') setVoiceExperience(value);
              else setDrawExperience(value);
            }} />

          {/* Custom mode: a separate decision from voice-vs-draw, since
              picking a LokSet happens first and voice/draw is chosen after,
              on the set's own launch buttons — see pages/loksets.tsx. */}
          <button
            onClick={() => setLocation('/loksets')}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm font-black uppercase tracking-wider text-muted-foreground transition-all hover:border-primary/30 hover:text-foreground"
          >
            <ListMusic className="h-4 w-4" /> Custom — my LokSets
          </button>

          {/* What you are about to play, spelled out. */}
          <p className="text-center text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground pb-1">
            {selectedLang?.name ?? language} · {category.replace(/_/g, ' ')} · {selectedCoverage.infinite ? 'endless counting' : selectedCoverage.count ? selectedCoverage.count + ' entries' : 'not available'}
          </p>

          {/* START button */}
          <motion.div animate={nameError && needsName ? { x: [0, -8, 8, -5, 0] } : {}} transition={{ duration: 0.35 }}>
            <Button
              onClick={handleStart}
              aria-describedby={needsName ? 'name-required-hint' : undefined}
              className={`w-full h-16 text-2xl font-black tracking-widest uppercase relative overflow-hidden transition-all
                ${isNeon ? 'neon-text-glow border-primary/50 hover:border-primary hover:bg-primary/15' : ''}`}
              size="lg"
            >
              <Play className="w-5 h-5 mr-3 fill-current" /> Start {mode}
            </Button>
          </motion.div>

          {needsName && (
            <p
              id="name-required-hint"
              className={`text-center text-[10px] font-mono uppercase tracking-[0.15em] leading-snug ${
                nameError ? 'text-destructive' : 'text-muted-foreground'
              }`}
            >
              {nameError ?? 'Optional: add a username in Options'}
            </p>
          )}

          <section aria-label="Learning tools" className="rounded-2xl border border-border bg-card/80 p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1 px-1">
              <p className="text-xs font-black uppercase tracking-wider text-muted-foreground">Learning tools</p>
              <span className="text-[10px] text-primary font-semibold">{catalogLanguageTotal(language)} entries</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([
                {route:'/numbers',name:'Number Lab',hint:'Endless counting',kind:'globe'},
                {route:'/study',name:'Study Desk',hint:'Progress & review',kind:'check'},
                {route:'/phrases',name:'Phrasebook',hint:'Real-life phrases',kind:'search'},
                {route:'/updates',name:'Lok Updater',hint:updater.available?'New build':updater.unreadIds.size>0?updater.unreadIds.size+' unread':'Release history',kind:'package'},
              ] as const).map(tool=><button key={tool.route} type="button" onClick={()=>{if(tool.route!=='/updates'){try{localStorage.setItem('lok-lingu-lang',language);localStorage.setItem('lok-lingu-cat',category);}catch{}}setLocation(tool.route);}} className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-background/50 p-2 text-left transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary">
                <UpdaterGlyph kind={tool.kind} size={17} className="shrink-0 text-primary"/>
                <span className="min-w-0"><span className="block text-xs font-black leading-tight">{tool.name}</span><span className="block text-[10px] text-muted-foreground leading-tight">{tool.hint}</span></span>
              </button>)}
            </div>
          </section>

          {/* OPTIONS toggle */}
          <button
            onClick={() => setShowOptions((v) => !v)}
            className="w-full flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground"
          >
            <Settings className="w-4 h-4" />
            <span>Options</span>
            {showOptions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {/* OPTIONS drawer */}
          <AnimatePresence>
            {showOptions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="border border-border rounded-xl bg-card p-4 space-y-4 mt-1">
                  {/* Username */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Username
                    </label>
                    <Input
                      placeholder="Enter your alias..."
                      value={localUsername}
                      onChange={(e) => setLocalUsername(e.target.value)}
                      className="font-mono"
                    />
                  </div>

                  {/* Language */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Language
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {isLoadingLanguages ? (
                        <div className="col-span-2 text-center text-xs text-muted-foreground py-2">
                          Loading…
                        </div>
                      ) : (
                        languagesData?.map((l) => (
                          <button
                            key={l.code}
                            onClick={() => setLanguage(l.code)}
                            className={`px-3 py-2 rounded-lg border text-sm font-bold transition-all ${
                              language === l.code
                                ? 'border-primary bg-primary/15 text-primary'
                                : 'border-border hover:border-primary/30 text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            {l.name}
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Category
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {categories.map((c) => (
                        <CategoryChip
                          key={c}
                          category={c}
                          language={language}
                          selected={category === c}
                          onSelect={() => setCategory(c)}
                          onNote={setCoverageNote}
                        />
                      ))}
                    </div>
                    {/* Micro-note fired by tapping a category, so the
                        mark is explained without a permanent block of text. */}
                    <AnimatePresence mode="wait">
                      {coverageNote && (
                        <motion.p
                          key={coverageNote}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2 }}
                          className="text-[10px] leading-snug text-amber-400/90 font-mono"
                        >
                          {coverageNote}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Mode */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Mode
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['voice', 'draw'] as const).map((m) => (
                        <button
                          key={m}
                          onClick={() => setMode(m)}
                          className={`px-3 py-2 rounded-lg border text-sm font-bold capitalize transition-all flex items-center justify-center gap-2 ${
                            mode === m
                              ? 'border-primary bg-primary/15 text-primary'
                              : 'border-border hover:border-primary/30 text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {m === 'voice' ? (
                            <Mic className="w-4 h-4" />
                          ) : (
                            <Pencil className="w-4 h-4" />
                          )}
                          {m}
                          {m === 'voice' && speechUnsupported && (
                            <AlertTriangle className="w-3 h-3 text-destructive" />
                          )}
                        </button>
                      ))}
                    </div>
                    {mode === 'voice' && speechUnsupported && (
                      <p className="text-[10px] text-destructive font-mono">
                        Not supported in this browser. Try Chrome, Edge, or Safari.
                      </p>
                    )}
                  </div>

                  {/* Response Speed */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Response Speed
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['fast', 'normal', 'relaxed'] as ResponseSpeed[]).map((s) => (
                        <button
                          key={s}
                          onClick={() => setSetting('responseSpeed', s)}
                          className={`px-2 py-2 rounded-lg border text-xs font-bold capitalize transition-all ${
                            responseSpeed === s
                              ? 'border-primary bg-primary/15 text-primary'
                              : 'border-border hover:border-primary/30 text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dev mode */}
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center space-x-2">
                      <Bug className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <span className="text-sm font-medium">Dev Mode</span>
                        <span className="text-[9px] text-muted-foreground font-mono ml-1.5 uppercase tracking-wider">
                          FPS · Errors · Engine
                        </span>
                      </div>
                    </div>
                    <Switch
                      checked={devMode}
                      onCheckedChange={(v) => {
                        setDevModeState(v);
                        setDevMode(v);
                      }}
                    />
                  </div>

                  {/* ── Seasons ─────────────────────────────────────── */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-base leading-none">
                          {SEASONS.find((s) => s.id === seasonId)?.glyphs[0] ?? '🌸'}
                        </span>
                        <div>
                          <span className="text-sm font-medium">Seasons</span>
                          <span className="text-[9px] text-muted-foreground font-mono ml-1.5 uppercase tracking-wider">
                            Ambient weather
                          </span>
                        </div>
                      </div>
                      <Switch
                        checked={seasonOn}
                        onCheckedChange={(v) => {
                          setSeasonOn(v);
                          setSeasonEnabled(v);
                          announceSeasonChange();
                        }}
                      />
                    </div>

                    {seasonOn && (
                      <div className="space-y-2.5 pl-1">
                        {/* Auto follows the calendar; pinned holds one season. */}
                        <div className="grid grid-cols-2 gap-1.5">
                          {(['auto', 'pinned'] as const).map((m) => (
                            <button
                              key={m}
                              onClick={() => {
                                setSeasonModeState(m);
                                setSeasonMode(m);
                                if (m === 'auto') setSeasonId(activeSeason().id);
                                announceSeasonChange();
                              }}
                              className={`px-3 py-1.5 rounded-lg border text-xs font-bold capitalize transition-all ${
                                seasonMode === m
                                  ? 'border-primary bg-primary/15 text-primary'
                                  : 'border-border text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {m === 'auto' ? 'Follow calendar' : 'Pick one'}
                            </button>
                          ))}
                        </div>

                        {seasonMode === 'pinned' && (
                          <div className="grid grid-cols-3 gap-1.5">
                            {SEASONS.map((s) => {
                              const owned = ownsSeason(s.id);
                              return (
                                <button
                                  key={s.id}
                                  onClick={() => {
                                    if (!owned) {
                                      setShowProfile(false);
                                      setLocation('/themes');
                                      return;
                                    }
                                    setSeasonId(s.id);
                                    pinSeason(s.id);
                                    announceSeasonChange();
                                  }}
                                  title={owned ? s.blurb : `${s.name}: unlock for ${s.cost} tokens`}
                                  aria-label={owned ? undefined : `${s.name}, locked. Unlock for ${s.cost} tokens on the Themes page`}
                                  className={`px-1.5 py-2 rounded-lg border text-[10px] font-bold transition-all ${
                                    seasonId === s.id
                                      ? 'border-primary bg-primary/15 text-primary'
                                      : owned
                                        ? 'border-border text-muted-foreground hover:text-foreground'
                                        : 'border-border border-dashed text-muted-foreground hover:text-foreground'
                                  }`}
                                >
                                  <span className="block text-base leading-none mb-1">
                                    {owned ? s.glyphs[0] : '🔒'}
                                  </span>
                                  {s.name.split(' ')[0]}
                                  {!owned && <span className="block font-normal mt-0.5">{s.cost} tokens</span>}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-1.5">
                          {(['low', 'medium', 'high'] as const).map((i) => (
                            <button
                              key={i}
                              onClick={() => {
                                setSeasonIntensityState(i);
                                setIntensity(i);
                                announceSeasonChange();
                              }}
                              className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold capitalize transition-all ${
                                seasonIntensity === i
                                  ? 'border-primary bg-primary/15 text-primary'
                                  : 'border-border text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {i}
                            </button>
                          ))}
                        </div>

                        {/* Off during play by default — the word on screen
                            should never compete with drifting petals. */}
                        <div className="flex items-center justify-between px-1">
                          <span className="text-xs text-muted-foreground">
                            Keep during games
                          </span>
                          <Switch
                            checked={seasonInPlay}
                            onCheckedChange={(v) => {
                              setSeasonInPlay(v);
                              setSeasonsInGame(v);
                              announceSeasonChange();
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Nav Style */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Navigation
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['classic', 'morphic'] as const).map((n) => (
                        <button
                          key={n}
                          onClick={() => {
                            setNavStyle(n);
                            localStorage.setItem('lok-lingu-nav-style', n);
                          }}
                          className={`px-3 py-2 rounded-lg border text-sm font-bold capitalize transition-all ${
                            navStyle === n
                              ? 'border-primary bg-primary/15 text-primary'
                              : 'border-border hover:border-primary/30 text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {n === 'classic' ? 'Bottom Tabs' : 'Morphic Pill'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Show Translation toggle */}
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center space-x-2">
                      <div>
                        <span className="text-sm font-medium">Show Translation</span>
                        <span className="text-[9px] text-muted-foreground font-mono ml-1.5 uppercase tracking-wider">
                          In-game
                        </span>
                      </div>
                    </div>
                    <Switch
                      checked={showTranslation}
                      onCheckedChange={(v) => {
                        setShowTranslation(v);
                        localStorage.setItem('lok-lingu-show-translation', String(v));
                      }}
                    />
                  </div>

                  {/* Hearts / survival toggle. Existed as a setting for a
                      while but neither game page ever read it — draw mode's
                      three lives were hardcoded on with no way to turn them
                      off, and voice mode had no lives at all, so a run there
                      never ended until the player stopped the mic
                      themselves. Both modes now read this, on by default. */}
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center space-x-2">
                      <HeartIcon className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <span className="text-sm font-medium">Hearts</span>
                        <span className="text-[9px] text-muted-foreground font-mono ml-1.5 uppercase tracking-wider">
                          3 lives · both modes
                        </span>
                      </div>
                    </div>
                    <Switch
                      checked={heartsMode}
                      onCheckedChange={(v) => setSetting('heartsMode', v)}
                    />
                  </div>

                  {/* Advanced settings (collapsible) */}
                  <div className="border-t border-border pt-3 mt-2">
                    <button
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span>Advanced</span>
                      <span>{showAdvanced ? '▲' : '▼'}</span>
                    </button>
                    <AnimatePresence>
                      {showAdvanced && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden space-y-3 pt-3"
                        >
                          {/* Font Picker toggle */}
                          <div className="space-y-1.5">
                            <button
                              onClick={() => setShowFonts(!showFonts)}
                              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                            >
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium">Font Overrides</span>
                              </div>
                              <span className="text-xs text-muted-foreground">{showFonts ? '▲' : '▼'}</span>
                            </button>
                            {showFonts && <FontPicker />}
                          </div>

                          {/* Celebrations link */}
                          <button
                            onClick={() => setLocation('/celebrations')}
                            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                          >
                            <div className="flex items-center space-x-2">
                              <Sparkles className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium">Celebrations</span>
                            </div>
                            <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">🎉</span>
                          </button>

                          {/* Canvas Design link (experimental sketch practice space) */}
                          <button
                            onClick={() => setLocation('/canvas-design')}
                            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
                          >
                            <div className="flex items-center space-x-2">
                              <Pencil className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <span className="text-sm font-medium">Canvas Design</span>
                                <span className="text-[9px] text-muted-foreground font-mono ml-1.5 uppercase tracking-wider">
                                  Experimental
                                </span>
                              </div>
                            </div>
                            <span className="text-xs text-muted-foreground font-mono">✏️</span>
                          </button>

                          {/* Dev Settings */}
                          <DevSettings />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ── Footer hint ──────────────────────────────────────────────── */}
      <div className="pb-[calc(1rem+var(--lok-bottom,env(safe-area-inset-bottom,0px)))] flex justify-center">
        <p className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-widest">
          Tap your avatar to access profile & settings
        </p>
      </div>

      <p className="pb-4 text-center text-xs text-muted-foreground">
        <a className="inline-block px-2 py-2 underline underline-offset-4" href="https://lokservices.gsix.online">Powered by Lok Services</a>
        <a className="inline-block px-2 py-2 underline underline-offset-4" href="https://gsix.online">Designed by GSix Designs</a>
      </p>

      <WaitlistDialog open={showWaitlist} onOpenChange={setShowWaitlist} />
    </div>
  );
}
