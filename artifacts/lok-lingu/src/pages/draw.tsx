import { StudioGoalMeter } from '@/components/studio-goal';
import { generateNumber, supportsInfiniteCounting, getCountingStart, matchesSpokenNumber, type GeneratedNumber } from '@/lib/number-words';
import { getExperience } from '@/lib/experience';
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useLocation } from 'wouter';
import { useGetWords } from '@workspace/api-client-react';
import { WORD_API_ENABLED } from '@/lib/word-api';
import { recognizeDrawingLocal, primeRecognizer } from '@/lib/draw-recognition-local';
import { useUser } from '../hooks/use-user';
import { useToast } from '../hooks/use-toast';
import {
  Heart, RotateCcw, Home, Check, Eraser, Eye, EyeOff,
  Timer, Sparkles, Volume2, VolumeX, Mic, MicOff, Loader2, ScanText, Keyboard,
  Maximize2, Minimize2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DrawCanvas, type DrawCanvasHandle } from '@/components/draw-canvas';
import { useCelebration, incrementCategoryLifetime, incrementTotalGames, getEquippedCompanion, companionWordsPlayed, incrementCompanionWords } from '@/hooks/use-celebration';
import { checkNightOwl, checkPerfectGame, checkSpeedDemon } from '@/lib/session-achievements';
import { useSettings } from '@/hooks/use-settings';
import { useCelebrationSound } from '@/hooks/use-celebration-sound';
import { CelebrationEffect } from '@/components/celebration-effect';
import { WordPop } from '@/components/word-pop';
import { useTheme } from '@/hooks/use-theme';
import { GameWord, type WordFeedback } from '@/components/game-word';
import { TokenEarnedLabel } from '@/components/token-earned-label';
import { TokenVaultLayer } from '@/components/token-vault-layer';
import { TokenPhysicsLayer, spawnTokenAt } from '@/components/token-physics-layer';
import { CompanionWidget } from '@/components/companion-widget';
import { CompanionLayer } from '@/components/companion-layer';
import { EventDirector } from '@/components/event-director';
import { useAnswerGate } from '@/hooks/use-answer-gate';
import type { WordPresentation } from '@/lib/word-effects';
import { resolveWordSet, CUSTOM_SET_KEY, CUSTOM_ORDER_KEY } from '@/lib/wordsets';
import { getVocabularyReadingHint, FALLBACK_WORDS, mergeWordLists, saveLocalScore } from '@/lib/offline-data';
import { speakWord, matchWord, matchTypedAnswer } from '@/lib/speech-utils';
import { useSpeechEngine } from '@/hooks/use-speech-engine';
import {
  recordAttempt,
  pickNextIndex,
  shouldSchedule,
  summarise,
  type SessionEntry,
} from '@/lib/review';
import { consumeHeart, earnTokens, addSkips } from '@/lib/economy';
import { rollReward, grantReward } from '@/lib/companion-rewards';
import { COMPANION_COMPLIMENT_EVENT } from '@/components/companion-widget';
import { getCompanionKit, currentStreakMultiplier, effectiveCompanionKit } from '@/lib/companions';

const INK_COLORS = [
  { label: 'Primary', value: 'hsl(var(--primary))' },
  { label: 'Rose', value: 'hsl(330 100% 60%)' },
  { label: 'Amber', value: 'hsl(38 100% 55%)' },
  { label: 'Violet', value: 'hsl(270 70% 60%)' },
  { label: 'White', value: '#ffffff' },
  { label: 'Charcoal', value: 'hsl(220 10% 30%)' },
];

const VOICE_CONFIRM_KEY = 'lok-lingu-draw-voice-confirm';
const WORD_DISPLAY_KEY = 'lok-lingu-draw-word-display';

const TRACE_GUIDE_KEY = 'lok-lingu-draw-trace-guide';

export default function Draw() {
  const [, setLocation] = useLocation();
  const [studio] = useState(() => getExperience('draw') === 'enhanced');
  const [penWidth, setPenWidth] = useState(12);
  const [studioNote, setStudioNote] = useState('Trace or write freely. Check when ready.');
  const checkingRef = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);
  const { userId } = useUser();
  const { toast } = useToast();

  // Counts this mount as one played session — see incrementTotalGames's
  // own doc comment for why nothing wrote this key before.
  useEffect(() => { incrementTotalGames(); checkNightOwl(); }, []);
  // Draw mode's only setGameOver(true) fires from inside the miss handler,
  // so a zero-mistake run can never reach it — check on navigate-away too,
  // same as game.tsx's unmount commitRun().
  useEffect(() => () => checkPerfectGame(sessionLogRef.current), []);

  // A LokSet launch (loksets.tsx) stamps this before navigating here — see
  // the matching comment in game.tsx. It overrides the plain language and
  // makes "category" meaningless, since the word list is hand-picked.
  const customSetId = localStorage.getItem(CUSTOM_SET_KEY);
  const customSet = useMemo(() => (customSetId ? resolveWordSet(customSetId) : null), [customSetId]);
  const language = customSet?.lang ?? localStorage.getItem('lok-lingu-lang') ?? 'es';
  const category = localStorage.getItem('lok-lingu-cat') || 'numbers';
  const customOrderMode = (localStorage.getItem(CUSTOM_ORDER_KEY) as 'sequential' | 'shuffle' | null)
    ?? customSet?.defaultOrderMode
    ?? 'shuffle';
  // Leaving to the main menu must drop the LokSet pin — see game.tsx's goHome.
  const goHome = useCallback(() => {
    localStorage.removeItem(CUSTOM_SET_KEY);
    localStorage.removeItem(CUSTOM_ORDER_KEY);
    setLocation('/');
  }, [setLocation]);

  const { data: apiWords } = useGetWords(language, category, {
    query: { enabled: WORD_API_ENABLED && !customSet, queryKey: ['words', language, category] },
  });

  /**
   * THE bug that made the word invisible, and it was never about layout.
   *
   * vercel.json rewrites `/(.*)` to `/index.html`, which also swallows API
   * paths. So in production `GET /words/es/numbers` returns 200 with
   * `text/html` — the app's own shell. custom-fetch infers "text" from that
   * content-type and hands back the raw HTML *string*; `response.ok` is true
   * so nothing throws and react-query records a success.
   *
   * The old `apiWords || FALLBACK_WORDS[...]` then did the damage: a
   * non-empty string is truthy, so the fallback never ran. Indexing a string
   * yields a single character, `"<".word` is undefined, and GameWord
   * rendered an empty <h1> — zero height, no crash, no word. Voice mode was
   * unaffected because it never calls this API at all.
   *
   * Note `[] || fallback` is broken for the same family of reason (an empty
   * array is also truthy), so this checks shape *and* content rather than
   * truthiness.
   */
  const words = useMemo(() => {
    if (customSet) {
      return customSet.entries.map((e) => ({ word: e.word, translation: e.translation, pronunciation: e.pronunciation }));
    }
    return mergeWordLists(FALLBACK_WORDS[language]?.[category] ?? [], apiWords);
  }, [customSet, apiWords, language, category]);

  // Pre-warm the Tesseract worker as soon as the page mounts so the first
  // recognition call doesn't have to wait for WASM + language pack loading.
  useEffect(() => { primeRecognizer(language); }, [language]);

  // ── game state ─────────────────────────────────────────────────────────────
  const [wordIndex, setWordIndex] = useState(0);
  const [countStart] = useState(getCountingStart);
  const infinite = !customSet && category === "numbers" && supportsInfiniteCounting(language);
  const countingValue = countStart + BigInt(wordIndex);
  const [count, setCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  /* Mirrors voice mode's word feedback so both modes react identically. */
  const [feedback, setFeedback] = useState<WordFeedback>('idle');
  const [inkColor, setInkColor] = useState(INK_COLORS[0].value);
  /**
   * The word above the canvas is NOT optional any more.
   *
   * It used to be one setting of three ('above' | 'canvas' | 'both'), and
   * landing on 'canvas' hid the heading entirely — which is exactly how
   * players ended up staring at a canvas with no word anywhere, since the
   * on-canvas trace guide is a faint watermark and easy to miss. Knowing
   * what you're being asked to draw is not a preference.
   *
   * Only the trace-guide watermark toggles now.
   */
  const [showGhost, setShowGhost] = useState(() => {
    const explicit = localStorage.getItem(TRACE_GUIDE_KEY);
    if (explicit !== null) return explicit === 'true';
    // Migrate the old three-way key: anyone previously on 'above' had the
    // guide off; every other value had it on.
    return localStorage.getItem(WORD_DISPLAY_KEY) !== 'above';
  });
  const [wordPopActive, setWordPopActive] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  /** Visual recognition in-flight */
  const [isRecognizing, setIsRecognizing] = useState(false);
  /** Shown only in voice-confirm mode after Done is pressed */
  const [awaitingVoice, setAwaitingVoice] = useState(false);

  /* ── companion events ────────────────────────────────────────────
     Deliberately *not* routed through `status`. Draw mode's `status`
     is coupled to advance timing — setting it to anything but 'idle'
     schedules the next word — so overloading it to mean "an event is
     blocking" would desync the whole loop. The gate is separate. */
  const [presentation, setPresentation] = useState<WordPresentation | null>(null);
  // See game.tsx's matching comment: a non-blocking event's presentation
  // can otherwise outlive the word it applied to and bleed onto the next
  // one for a beat if the player answers before the event's own timer
  // clears it.
  useEffect(() => {
    setPresentation(null);
  }, [wordIndex]);
  // Mirror Mode's double-tokens payoff — see game.tsx's matching comment.
  const presentationRef = useRef(presentation);
  presentationRef.current = presentation;
  const gate = useAnswerGate({
    // Same reason as voice mode: the recogniser stays hot while blocked
    // and would silently eat whatever the player says at a locked screen.
    onAcquire: () => stopListeningRef.current(),
  });
  const gateRef = useRef(gate);
  gateRef.current = gate;
  /* useSpeechEngine is initialised further down and needs `gate`, so the
     stop function is reached through a ref rather than reordering. */
  const stopListeningRef = useRef<() => void>(() => {});
  /** Whether voice confirmation is enabled (opt-in, default off) */
  const [voiceConfirmEnabled, setVoiceConfirmEnabled] = useState(
    () => localStorage.getItem(VOICE_CONFIRM_KEY) === 'true',
  );

  const prefersReducedMotion = useReducedMotion();
  const celebration = useCelebration();
  // On by default (see hooks/use-settings.ts). Previously this setting was
  // declared but nothing read it, so draw mode's three lives were always
  // on with no way to turn them off.
  const { heartsMode, matchTolerance } = useSettings();
  /* The equipped kit, read once per mount and resolved through
     effectiveCompanionKit() — see game.tsx's matching comment. Every perk
     is a field on it; no equip-id checks remain. */
  const [equippedId] = useState(() => getEquippedCompanion());
  const [kit] = useState(() =>
    effectiveCompanionKit(getCompanionKit(equippedId ?? '') ?? null, companionWordsPlayed(equippedId ?? '')),
  );
  // Revive (Phoenix): survive 0 hearts instead of ending the run.
  const reviveLeftRef = useRef(kit?.revive?.perMatch ?? 0);
  /* Read through a ref by the scheduler, which runs inside callbacks with
     their own dependency arrays. */
  const kitRef = useRef(kit);
  kitRef.current = kit;
  const wolfTiers = kit?.streakMultiplier;
  const wolfStreakRef = useRef(0);
  const craneShield = kit?.shield;
  const craneFoldRef = useRef(0);
  const craneShieldActiveRef = useRef(false);
  const sparrowBurst = kit?.burstChance;
  const tigerAmbush = kit?.ambush;
  const ambushActiveRef = useRef(false);
  const [ambushFlagged, setAmbushFlagged] = useState(false);
  const growthKit = kit?.growth;
  const growthWordsRef = useRef(0);
  const [growthStage, setGrowthStage] = useState(0);
  const { play: playSound } = useCelebrationSound();
  const { theme } = useTheme();

  // Token earned label — shown briefly near the streak counter after each hit.
  const [tokenLabel, setTokenLabel] = useState<{ key: number; text: string }>({ key: 0, text: '' });

  const canvasRef = useRef<DrawCanvasHandle>(null);
  const lifetimeBase = useRef(parseInt(localStorage.getItem('lok-lingu-lifetime-tokens') || '0'));

  // Refs for stale-closure safety inside the speech onResult callback
  const statusRef = useRef(status);
  statusRef.current = status;
  const gameOverRef = useRef(gameOver);
  gameOverRef.current = gameOver;
  const voiceConfirmRef = useRef(voiceConfirmEnabled);
  voiceConfirmRef.current = voiceConfirmEnabled;

  // Must be declared before the effects below to avoid TDZ errors.
  // Bounded the way game.tsx does — pickNextIndex's result is not clamped to
  // the list length, so a raw lookup could fall off the end and hand back
  // undefined, which this file then dereferences unguarded.
  const currentWord = useMemo<{word:string;translation:string;pronunciation?:string;decimal?:string;reading?:GeneratedNumber["reading"]} | undefined>(() => infinite ? generateNumber(countingValue, language) ?? undefined : words?.length ? words[wordIndex % words.length] : undefined, [infinite, countingValue, language, words, wordIndex]);
  const currentWordRef = useRef(currentWord);
  /* Review scheduling: what was attempted this run, and the last few
     indices served so the scheduler doesn't repeat the word on screen. */
  const sessionLogRef = useRef<SessionEntry[]>([]);
  const recentRef = useRef<number[]>([]);
  const hitTimestampsRef = useRef<number[]>([]);
  /* The HUD element physics tokens launch from. */
  const tokenAnchorRef = useRef<HTMLDivElement>(null);
  const wordZoneRef = useRef<HTMLDivElement>(null);
  // Optional larger canvas — collapses the ink-color row to give the
  // canvas more room, since it already scales via w-full + aspect-ratio.
  const [expanded, setExpanded] = useState(false);
  currentWordRef.current = currentWord;

  // Hint (Wren) — see game.tsx's matching comment. The guest word itself
  // stays voice-only, but a companion's game-over sign-off applies
  // wherever a run can end.
  const hintKit = kit?.hint;
  const [wrenHint, setWrenHint] = useState<string | null>(null);
  useEffect(() => {
    if (!hintKit || !currentWord?.word) {
      setWrenHint(null);
      return;
    }
    setWrenHint(Math.random() < hintKit.chance ? currentWord.word[0] : null);
  }, [hintKit, currentWord?.word]);

  // Tiger's ambush — see game.tsx's matching comment.
  useEffect(() => {
    const flagged = !!tigerAmbush && !!currentWord?.word && Math.random() < tigerAmbush.chance;
    ambushActiveRef.current = flagged;
    setAmbushFlagged(flagged);
  }, [tigerAmbush, currentWord?.word]);

  // ── success / failure handlers ─────────────────────────────────────────────
  const handleSuccess = useCallback(() => {
    if (statusRef.current !== 'idle' || gameOverRef.current) return;
    statusRef.current = 'success';
    if (studio) setStudioNote('Recognized! Great work.');
    setStatus('success');
    setFeedback('hit');
    setAwaitingVoice(false);
    setIsRecognizing(false);
    setWordPopActive(true);
    setCount((prev) => prev + 1);
    const { milestoneHit, tokenBonus } = celebration.incrementMatch(language);
    incrementCategoryLifetime(language, category);
    // Ultimate unlock progress — see game.tsx's matching comment.
    if (equippedId) incrementCompanionWords(equippedId);
    const rate = celebration.boostActive ? 4 : 2;
    // Wolf's pack bonus — see game.tsx's matching comment.
    wolfStreakRef.current += 1;
    const wolfMult = currentStreakMultiplier(wolfTiers, wolfStreakRef.current);
    const wolfBonus = wolfMult > 1 ? Math.round(rate * (wolfMult - 1)) : 0;
    if (wolfBonus > 0) earnTokens(wolfBonus);
    // Sparrow / Tiger — see game.tsx's matching comment.
    const sparrowHit = !!sparrowBurst && Math.random() < sparrowBurst.chance;
    const sparrowBonus = sparrowHit ? Math.round(rate * sparrowBurst!.extraMult) : 0;
    if (sparrowBonus > 0) earnTokens(sparrowBonus);
    const ambushHit = ambushActiveRef.current;
    const ambushBonus = ambushHit && tigerAmbush ? Math.round(rate * tigerAmbush.bonusMult) : 0;
    if (ambushBonus > 0) earnTokens(ambushBonus);
    ambushActiveRef.current = false;
    // Mirror Mode — see game.tsx's matching comment.
    const mirrorBonus = presentationRef.current?.flipX ? rate : 0;
    if (mirrorBonus > 0) earnTokens(mirrorBonus);
    // Robot / Sprout — see game.tsx's matching comment.
    if (kitRef.current?.complimenter) {
      window.dispatchEvent(new CustomEvent(COMPANION_COMPLIMENT_EVENT));
    }
    const skipEvery = kitRef.current?.skipEvery;
    if (skipEvery && celebration.matchCount > 0 && celebration.matchCount % skipEvery === 0) {
      addSkips(1);
    }
    let growthBloomLabel: string | null = null;
    if (growthKit) {
      growthWordsRef.current += 1;
      if (growthWordsRef.current >= growthKit.bloomEvery) {
        growthWordsRef.current = 0;
        setGrowthStage(0);
        growthBloomLabel = `🌸 ${grantReward(rollReward(growthKit.rewards))}`;
        playSound('chime', 'big');
      } else {
        setGrowthStage(Math.floor(growthWordsRef.current / growthKit.every));
      }
    }
    // Crane's fold-a-crane shield — see game.tsx's matching comment.
    let craneReady = false;
    if (craneShield && !craneShieldActiveRef.current) {
      craneFoldRef.current += 1;
      if (craneFoldRef.current >= craneShield.foldsNeeded) {
        craneFoldRef.current = 0;
        craneShieldActiveRef.current = true;
        craneReady = true;
        playSound('chime', 'big');
      }
    }
    const labelText = growthBloomLabel
      ? growthBloomLabel
      : craneReady
      ? '🕊️ Shield ready!'
      : milestoneHit && tokenBonus > 0
        ? `+${tokenBonus} 🎁`
        : ambushBonus > 0
          ? `+${rate + ambushBonus} 🐅`
          : sparrowBonus > 0
            ? `+${rate + sparrowBonus} ⚡`
            : wolfBonus > 0
              ? `+${rate + wolfBonus} 🐺`
              : mirrorBonus > 0
                ? `+${rate + mirrorBonus} 🪞`
                : `+${rate}`;
    setTokenLabel((prev) => ({ key: prev.key + 1, text: labelText }));
    spawnTokenAt(tokenAnchorRef.current);
    // Promote this word up a Leitner box before advancing.
    const drawn = currentWordRef.current?.word;
    if (drawn) {
      recordAttempt(language, drawn, true);
      sessionLogRef.current.push({ word: drawn, correct: true });
      hitTimestampsRef.current.push(Date.now());
      checkSpeedDemon(hitTimestampsRef.current);
    }
    canvasRef.current?.fadeOut(900);
    setTimeout(() => {
      if (!words) return;
      // Round-robin taught position, not vocabulary. Outside of ordinal
      // categories the next word is now drawn by the review scheduler.
      // A LokSet's order choice overrides the category-based default — see
      // the matching logic and comment in game.tsx's advanceWord.
      const sequential = customSetId ? customOrderMode === 'sequential' : !shouldSchedule(category);
      if (infinite) {
        setWordIndex(prev => prev + 1);
      } else if (!sequential && words.length > 1) {
        const next = pickNextIndex(
          language,
          words.map((w: any) => w.word ?? String(w)),
          recentRef.current,
          kitRef.current?.lengthBias,
        );
        recentRef.current = [...recentRef.current, next].slice(-4);
        setWordIndex(next);
      } else {
        setWordIndex((prev) => (prev + 1) % words.length);
      }
      setStatus('idle');
      setFeedback('idle');
    }, 1000);
  }, [status, gameOver, words, celebration, language, category, studio, infinite, customSetId, customOrderMode]);

  const handleFailure = useCallback(() => {
    if (statusRef.current !== 'idle' || gameOverRef.current) return;
    statusRef.current = 'error';
    // Crane's shield absorbs this miss outright: no heart lost, fold
    // progress and Wolf's streak tracking both left alone.
    const shielded = craneShieldActiveRef.current;
    if (shielded) {
      craneShieldActiveRef.current = false;
      setTokenLabel((prev) => ({ key: prev.key + 1, text: '🕊️ Shield broke — protected!' }));
      playSound('thud', 'mini');
    } else {
      wolfStreakRef.current = 0;
    }
    setStatus('error');
    setFeedback('miss');
    // Voice mode clears a miss at a flat 500ms regardless of the response
    // speed preset; matched here so the two feel the same.
    setTimeout(() => setFeedback('idle'), 500);
    setAwaitingVoice(false);
    setIsRecognizing(false);
    setShakeKey((k) => k + 1);
    navigator.vibrate?.([80, 40, 140]);
    // Drops the word to box 0 so it resurfaces soon rather than waiting
    // for the round-robin to come all the way back around.
    const drawn = currentWordRef.current?.word;
    if (drawn) {
      recordAttempt(language, drawn, false);
      sessionLogRef.current.push({ word: drawn, correct: false });
    }
    // With hearts off this is endless practice — a miss still shakes and
    // clears the canvas, it just never ends the run. A shielded miss is
    // treated the same way regardless of hearts mode.
    // Tiger's ultimate only — see game.tsx's matching comment.
    const ambushPenalty = kitRef.current?.ambushPenalty && ambushActiveRef.current ? 1 : 0;
    const newLives = heartsMode && !shielded ? lives - 1 - ambushPenalty : lives;
    if (ambushPenalty > 0) {
      setTokenLabel((prev) => ({ key: prev.key + 1, text: '🐅 Ambush missed — extra heart lost!' }));
    }
    setLives(newLives);
    setTimeout(() => {
      if (heartsMode && !shielded && newLives <= 0) {
        /*
         * Both sides kept: the heartsMode gate (so survival can still be
         * turned off in settings) AND main's banked-heart rescue. A player
         * who bought hearts in the shop spends one to continue instead of
         * losing the run; only when the bank is empty does it end.
         *
         * consumeHeart() (economy.ts), not a raw consumables.ts read/write.
         * The original merge resolution wired this through
         * getConsumableCount/setConsumableCount, which touch the same
         * 'lok-lingu-hearts' key but never dispatch ECONOMY_EVENT — so the
         * wallet/shop HUD kept showing the pre-spend count until some
         * unrelated economy action forced a refresh. consumeHeart() already
         * does the read-check-decrement-announce dance correctly; every
         * other heart-spend path in the app already goes through it.
         */
        if (consumeHeart()) {
          setLives(1);
          canvasRef.current?.clear();
          setStatus('idle');
          return;
        }
        // Phoenix's marquee perk: once per match, revive instead of
        // ending the run. Checked after the banked-heart rescue (a
        // purchased heart is spent first; Phoenix is the last resort).
        if (reviveLeftRef.current > 0) {
          reviveLeftRef.current -= 1;
          setLives(1);
          setTokenLabel((prev) => ({ key: prev.key + 1, text: '🔥 Reborn!' }));
          canvasRef.current?.clear();
          setStatus('idle');
          return;
        }
        setGameOver(true);
        saveLocalScore({ userId: userId || 1, language, category, count });
      } else {
        canvasRef.current?.clear();
        setStatus('idle');
      }
    }, 600);
  }, [status, gameOver, lives, heartsMode, userId, language, category, count]);

  const handleClear = useCallback(() => {
    canvasRef.current?.clear();
  }, []);

  // ── Done handler ───────────────────────────────────────────────────────────
  const handleDone = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || status !== 'idle' || gameOver || isRecognizing || checkingRef.current) return;
    // A blocking event's gesture surface sits over the canvas, so strokes
    // pause with it — but submitting is guarded here too, because the
    // player can still reach Done through the HUD the surface leaves live.
    if (gateRef.current.isBlocked()) return;

    if (canvas.getStrokes() < 1) {
      if (studio) setStudioNote('Add at least one stroke before checking.');
      else handleFailure();
      return;
    }

    // Voice-confirm mode: old behavior — prompt the player to speak.
    if (voiceConfirmEnabled) {
      setAwaitingVoice(true);
      return;
    }

    // Default: free local recognition via Tesseract.js (no API cost).
    // snapshotStrokes() strips the ghost guide from the image so the OCR
    // engine cannot read the watermark instead of the player's actual drawing.
    const imageDataUrl = canvas.snapshotStrokes();
    const word = currentWordRef.current?.word;
    if (!word) return;

    checkingRef.current = true;
    setIsRecognizing(true);
    try {
      const verdict = await recognizeDrawingLocal(imageDataUrl, word, language);
      if (!mountedRef.current || currentWordRef.current?.word !== word || statusRef.current !== 'idle') return;
      if (verdict === 'ACCEPT') {
        handleSuccess();
      } else if (studio || verdict === 'CLOSE') {
        if (!studio) toast({title:'Almost there',description:'Try a clearer drawing. No heart lost.'});
        setStudioNote(verdict === 'CLOSE' ? 'Almost there! Add clarity or retry the last stroke.' : 'Could not recognize that yet. Try larger, clearer strokes.');
        recordAttempt(language, word, false);
        sessionLogRef.current.push({ word, correct: false });
        setFeedback('miss');
        setTimeout(() => setFeedback('idle'), 500);
      } else {
        handleFailure();
      }
    } catch {
      if (!mountedRef.current) return;
      if (studio) setStudioNote('Recognition unavailable. Your ink is safe; retry or use voice confirmation.');
      toast({
        title: 'Recognition unavailable',
        description: "Couldn't read your drawing — try again.",
      });
    } finally {
      checkingRef.current = false;
      if (mountedRef.current) setIsRecognizing(false);
    }
  }, [
    status, gameOver, isRecognizing, voiceConfirmEnabled,
    handleFailure, handleSuccess, language, toast, studio,
  ]);

  // True while speakWord() is playing back. Without this, tapping "Listen"
  // (or the word appearing while speech confirm is still armed) let the
  // TTS saying the exact target word bleed into a hot mic on any device
  // without headphones or real echo cancellation — the recognizer heard
  // its own playback and registered it as the player's answer, which is
  // "I click the audio and it lets the word pass" from the outside.
  const speechMutedRef = useRef(false);

  // ── voice engine (used only when voiceConfirmEnabled) ─────────────────────
  // Hooks must always be called — we just conditionally start/stop listening.
  const { isListening, emptySessions, lastError, startListening, stopListening } = useSpeechEngine({
    lang: language,
    expected: currentWord ? [currentWord.word] : [],
    onResult: useCallback(
      (spoken: string, isFinal: boolean, alternatives?: string[]) => {
        if (!isFinal) return;
        if (speechMutedRef.current) return;
        if (!voiceConfirmRef.current) return; // voice answering off — ignore
        if (statusRef.current !== 'idle' || gameOverRef.current || checkingRef.current) return;
        if (gateRef.current.isBlocked()) return;
        const target = currentWordRef.current?.word;
        if (!target) return;
        // No strokes gate. Voice is an *alternative* answer, not a second
        // step after drawing — previously you had to draw something before
        // speech counted at all, which made "answer by voice" impossible.
        const pronunciation = currentWordRef.current?.pronunciation as string | undefined;
        if ([spoken, ...(alternatives ?? [])].some(value => (matchWord(value, target, pronunciation ? [pronunciation] : [], matchTolerance) || matchesSpokenNumber(value, currentWordRef.current?.decimal, language)))) {
          handleSuccess();
        } else {
          // A wrong *spoken* answer shouldn't cost a life the way a wrong
          // drawing does — recognition mishears often enough that it would
          // punish the microphone rather than the player. Let them retry.
          setFeedback('miss');
          setTimeout(() => setFeedback('idle'), 500);
        }
      },
      [handleSuccess, handleFailure, matchTolerance],
    ),
  });

  useEffect(() => {
    if (!voiceConfirmEnabled) return undefined;
    startListening();
    return () => stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceConfirmEnabled]);

  // Typed-answer fallback for "say the word" — same reasoning as game.tsx:
  // no API tells us the mic is being held by a phone call, so repeated
  // empty/failed sessions are treated as the signal instead.
  const [showTypedConfirm, setShowTypedConfirm] = useState(false);
  const [typedConfirm, setTypedConfirm] = useState('');
  const micLikelyBlockedDraw =
    voiceConfirmEnabled && (emptySessions >= 3 || lastError === 'not-allowed' || lastError === 'network' || lastError === 'engine-unavailable');

  useEffect(() => {
    if (micLikelyBlockedDraw) setShowTypedConfirm(true);
  }, [micLikelyBlockedDraw]);

  stopListeningRef.current = stopListening;

  const submitTypedConfirm = useCallback(() => {
    const value = typedConfirm.trim();
    if (!value) return;
    if (statusRef.current !== 'idle' || gameOverRef.current || checkingRef.current) return;
    if (gateRef.current.isBlocked()) return;
    const target = currentWordRef.current?.word;
    if (!target) return;
    const pronunciation = currentWordRef.current?.pronunciation as string | undefined;
    if (matchTypedAnswer(value, target)) {
      handleSuccess();
    } else {
      handleFailure();
    }
    setTypedConfirm('');
  }, [typedConfirm, handleSuccess, handleFailure]);

  // Toggle voice confirm, persist preference, start/stop mic accordingly
  const toggleVoiceConfirm = useCallback(() => {
    setVoiceConfirmEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(VOICE_CONFIRM_KEY, String(next));
      if (!next) {
        stopListening();
        setAwaitingVoice(false);
        setShowTypedConfirm(false);
      }
      return next;
    });
  }, [stopListening]);

  // ── body scroll lock (from Task #31) ──────────────────────────────────────
  useEffect(() => {
    const prev = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prev;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, []);

  // Plays a word and mutes voice-confirm matching for the real duration of
  // playback — speakWord's promise already accounts for actual playback
  // length, so this is not a guessed timer.
  const playbackId = useRef(0);
  const speakMuted = useCallback((word: string) => {
    const id = ++playbackId.current;
    speechMutedRef.current = true;
    speakWord(word, language).finally(() => {
      if (id === playbackId.current) speechMutedRef.current = false;
    });
  }, [language]);

  // ── TTS on word change ("voice quip", toggleable) ──────────────────────────
  const [autoSpeak, setAutoSpeak] = useState(
    () => localStorage.getItem('lok-lingu-draw-autospeak') !== 'false',
  );
  useEffect(() => {
    localStorage.setItem('lok-lingu-draw-autospeak', String(autoSpeak));
  }, [autoSpeak]);
  useEffect(() => {
    if (!autoSpeak || !currentWord) return undefined;
    const timer = setTimeout(() => speakMuted(currentWord.word), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordIndex, currentWord, language, autoSpeak]);

  // ── render ─────────────────────────────────────────────────────────────────
  // Mirrors game.tsx. Without it, an empty word list white-screens the page,
  // because everything below dereferences currentWord.word unguarded.
  if (!currentWord) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-6 bg-background px-8 text-center">
        <Sparkles className="w-12 h-12 text-muted-foreground opacity-60" />
        <div className="space-y-2">
          <p className="text-lg font-black uppercase tracking-widest text-foreground">No words found</p>
          <p className="text-sm text-muted-foreground font-mono">
            No word list for <span className="text-foreground font-bold">{language}</span> /{' '}
            <span className="text-foreground font-bold">{category}</span>.
            <br />Try a different language or category.
          </p>
        </div>
        <Button size="lg" onClick={goHome} className="gap-2">
          <Home className="w-5 h-5" /> Home
        </Button>
      </div>
    );
  }

  return (
    <div
      className="relative draw-screen w-full bg-background overflow-hidden flex flex-col select-none"
      /*
       * `pan-y`, not `none`. Effective touch-action is the intersection across
       * all ancestors, so `none` here silently disabled finger scrolling for
       * the entire subtree — which made the `overflow-y-auto` column below
       * inert and left the Clear/Done row unreachable whenever the layout ran
       * taller than the screen. `pan-y` keeps vertical scrolling available
       * while still blocking pinch-zoom and double-tap-zoom; the canvas itself
       * sets `touch-action: none` locally, so drawing is unaffected.
       */
      style={{ touchAction: 'pan-y', overscrollBehavior: 'none' } as React.CSSProperties}
    >
      {/* Draw mode never mounted this, so equipping a Vault skin here
          silently rendered nothing at all. */}
      <TokenVaultLayer animKey={tokenLabel.key} />
      <TokenPhysicsLayer />
      <CompanionLayer
        zoneRef={wordZoneRef}
        wordCount={celebration.matchCount}
        onReward={(label) => setTokenLabel((prev) => ({ key: prev.key + 1, text: label }))}
      />
      <EventDirector
        wordCount={celebration.matchCount}
        gate={gate}
        onPresentation={setPresentation}
        onNotice={(text) => setTokenLabel((prev) => ({ key: prev.key + 1, text }))}
        // The canvas owns the pointer here, so a non-blocking gesture event
        // would quietly swallow strokes mid-drawing.
        pointerFree={false}
        botLokoAlly={kit?.id === 'bot-loko' && !!kit?.droneAlly}
      />
      <CompanionWidget side="left" streak={count} growthStage={growthStage} />

      {wordPopActive && <WordPop onComplete={() => setWordPopActive(false)} />}

      {celebration.milestone && (
        <CelebrationEffect
          celebration={celebration.milestone.celebration}
          intensity={celebration.milestone.intensity}
          onComplete={() => celebration.clearMilestone()}
        />
      )}

      {/* ── Header bar ───────────────────────────────────────────────────── */}
      <div className="absolute top-0 left-0 w-full px-6 pt-6 flex justify-between items-start z-10">
        <div className="flex flex-col gap-1">
          {heartsMode && (
            <div className="flex space-x-2">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`w-8 h-8 transition-all duration-300 ${
                    i < lives ? 'text-destructive fill-destructive' : 'opacity-20 text-muted-foreground'
                  }`}
                />
              ))}
            </div>
          )}
          <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">
            {language.toUpperCase()} · {celebration.lifetimeWords(language).toLocaleString()}
          </span>
        </div>

        <div className="flex items-start gap-3">
          {/* Voice answering. Off by default; when on, saying the word is a
              valid answer on its own — you don't have to draw first. */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mt-1 flex items-center gap-1.5">
                <motion.span
                  className={voiceConfirmEnabled ? 'text-primary' : 'text-muted-foreground/60'}
                  // A slow breathing pulse while the mic is live, so it's
                  // obvious the app is listening. Framer respects the
                  // reduced-motion check below by simply not animating.
                  animate={
                    voiceConfirmEnabled && !prefersReducedMotion
                      ? { scale: [1, 1.18, 1], opacity: [0.75, 1, 0.75] }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={
                    voiceConfirmEnabled && !prefersReducedMotion
                      ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.2 }
                  }
                >
                  {voiceConfirmEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                </motion.span>
                <Switch
                  checked={voiceConfirmEnabled}
                  onCheckedChange={toggleVoiceConfirm}
                  aria-label="Answer by voice"
                  className="scale-75 origin-left"
                />
              </div>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-[190px] text-center">
              <p className="text-xs">
                {voiceConfirmEnabled
                  ? 'Voice answering on — say the word or draw it, whichever you prefer.'
                  : 'Voice answering off — draw the word and tap Done.'}
              </p>
            </TooltipContent>
          </Tooltip>

          <div ref={tokenAnchorRef} className="relative text-right">
            <TokenEarnedLabel animKey={tokenLabel.key} label={tokenLabel.text} />
            <span className="text-[10px] font-mono tracking-widest opacity-50 mb-0.5 select-none block">
              🪙 {(lifetimeBase.current + celebration.tokensEarnedRef.current).toLocaleString()}
            </span>
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Streak</span>
              {celebration.boostActive && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="flex items-center gap-1 text-[10px] font-black text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded-full animate-pulse">
                      <Sparkles className="w-3 h-3" /> 2x
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="left">
                    <p className="text-xs">2x Tokens Active! Congratulations on 100 streak!</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            {/* Deliberately NOT `.game-word`. That class sets its font-size
                from --word-size-* with a 4.5rem/8rem fallback, and it lives
                in @layer utilities *after* Tailwind's — so `text-5xl` lost
                and this counter rendered at up to 128px, inflating the
                absolute header to ~150px tall and covering the word below. */}
            <div
              className="text-4xl md:text-5xl font-black leading-none word-glow"
              style={{ color: 'var(--word-color)', fontFamily: 'var(--word-font)' }}
            >
              {count}
            </div>
          </div>
        </div>
      </div>

      {/* ── Top rod indicator ─────────────────────────────────────────────── */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary to-primary/50 opacity-30" />

      {/* ── Main game area ─────────────────────────────────────────────────
          `justify-start` and scrollable, NOT `justify-center`. Centering a
          column that overflows splits the excess evenly and the root's
          `overflow-hidden` then discards the top half — which is where the
          word lives. That is why the word kept disappearing. Padding-top
          reserves the absolutely-positioned header's height so nothing
          renders underneath it.

          Kept over main's `overflow-hidden` on purpose: that variant clips
          the overflow instead of scrolling it, which is exactly what put the
          Clear/Done row off-screen and unreachable on a phone. */}
      {/* Wraps the word, the draw canvas, and the Clear/Done row as one
          rect — companion-layer.tsx's zoneRef forbids collectibles from
          spawning anywhere in it, satisfying both "never occlude the word"
          and "never overlap the draw canvas" with a single boundary. */}
      <div ref={wordZoneRef} className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-start px-4 pt-20 pb-2">
        <AnimatePresence mode="wait">
          {!gameOver ? (
            // NOT keyed by wordIndex. It was, which meant every word change
            // remounted this whole subtree — including GameWord below,
            // which runs its own AnimatePresence internally keyed on the
            // same wordIndex value. Two AnimatePresence controllers nested
            // one inside the other, both firing on the identical key change
            // at the identical moment, is exactly the kind of conflict that
            // leaves a child stuck at its `initial` (opacity: 0) state
            // instead of ever animating in — which is why the word was
            // rendering completely invisible rather than just mis-sized or
            // clipped. The canvas doesn't need this remount either; it's
            // cleared explicitly via canvasRef, not by keying. This only
            // needs to swap for the gameOver screen below, so it keys on
            // that instead.
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              /* `h-full` so this column inherits the scrollport's definite
                 height instead of hugging its content. That is what gives the
                 canvas wrapper's `flex-1` real leftover space to claim, and so
                 what makes the canvas adapt to the device rather than taking a
                 fixed share of it. */
              className={`w-full h-full flex flex-col gap-3 transition-all duration-300 ${expanded ? 'max-w-2xl' : 'max-w-md'}`}
            >
              {/* The same component voice mode uses, so the hit/miss
                  reactions are identical by construction. Always rendered —
                  never behind a condition. Only the ceiling is pulled in,
                  because here the word shares the screen with a canvas. */}
              <div className={`shrink-0 text-center ${currentWord.word.length > 80 ? "max-h-[30vh] overflow-y-auto" : ""}`}>
                <GameWord
                  word={currentWord.word}
                  translation={infinite ? `${countingValue.toString()} · ${currentWord.reading === "digits" ? "Digit reading" : currentWord.translation}` : currentWord.translation}
                  pronunciation={currentWord.pronunciation ?? (getVocabularyReadingHint(language,currentWord.word) ? 'Reading guide: '+getVocabularyReadingHint(language,currentWord.word) : undefined)}
                  feedback={feedback}
                  animKey={wordIndex}
                  scale={0.65}
                  presentation={presentation ?? undefined}
                />
                {/* Wren's hint — a quiet nudge, not the answer. */}
                {wrenHint && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-mono text-sky-300 animate-in fade-in duration-300">
                    <span aria-hidden>🪶</span>
                    <span>starts with "{wrenHint}"</span>
                  </div>
                )}
                {ambushFlagged && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-400/10 px-3 py-1 text-xs font-mono text-orange-300 animate-in fade-in duration-300">
                    <span aria-hidden>🐅</span>
                    <span>ambush — bonus if you get this one!</span>
                  </div>
                )}
              </div>

              {/*
                Canvas — a spacer/border split, deliberately two boxes.

                The SPACER (`flex-1 min-h-[10rem]`, centered) is what claims
                leftover height and makes the drawing area adapt to the
                device, same as before. It carries no border.

                The BORDER box inside it is capped by `max-w-full max-h-full`
                against that spacer AND fixed to `aspect-[520/390]` — the
                bitmap's own ratio — so the browser picks whichever axis
                actually binds and derives the other from the ratio, instead
                of stretching one axis independently. That box is the
                canvas's entire containing block, and the canvas fills it at
                a flat 100%/100%, so there is no separate measurement that
                could disagree with what's drawn: the border always matches
                the canvas exactly, on every screen.

                One box doing both jobs (a single element with `flex-1` AND
                `aspect-ratio`) does not work: Tailwind's `flex-1` is
                `flex-basis: 0%`, and flex-grow distributes the container's
                free space from that zero basis, overriding the aspect ratio's
                preferred size entirely — measured breaking the ratio to
                0.599 on a tablet. Splitting the growth from the ratio
                constraint is what keeps both honest.
              */}
              <div className="flex-1 min-h-[10rem] w-full flex items-center justify-center">
                <motion.div
                  key={shakeKey}
                  animate={shakeKey > 0 ? {
                    x: [-20, 20, -18, 18, -12, 12, -8, 8, -4, 4, 0],
                    rotate: [-2, 2, -1.5, 1.5, -1, 1, 0]
                  } : { x: 0, rotate: 0 }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                  className={`relative rounded-xl border-2 overflow-hidden transition-colors duration-300 max-w-full max-h-full aspect-[520/390] ${
                    status === 'error'
                      ? 'border-destructive shadow-lg shadow-destructive/50'
                      : status === 'success'
                        ? 'border-primary'
                        : isRecognizing
                          ? 'border-primary/60'
                          : 'border-border'
                  }`}
                >
                  <DrawCanvas
                    ref={canvasRef}
                    color={inkColor}
                    bg="hsl(var(--card))"
                    ghostText={showGhost ? currentWord.word : undefined}
                    ghostOpacity={0.14}
                    disabled={isRecognizing || status !== 'idle'}
                    guided={studio}
                    penWidth={studio ? penWidth : 12}
                  />
                  {isRecognizing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/60 backdrop-blur-sm pointer-events-none gap-2">
                      <Loader2 className="w-8 h-8 text-primary animate-spin" />
                      <span className="text-xs font-black uppercase tracking-widest text-primary">
                        Checking…
                      </span>
                    </div>
                  )}
                  {status === 'error' && !isRecognizing && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="text-4xl font-black text-destructive uppercase tracking-widest opacity-80 drop-shadow-lg select-none">
                        WRONG!
                      </span>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Ink color picker — collapsed in expanded mode to give the canvas more room */}
              {!expanded && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {INK_COLORS.map((c) => (
                    <button
                      key={c.label}
                      onClick={() => setInkColor(c.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        inkColor === c.value ? 'border-foreground scale-110' : 'border-transparent'
                      }`}
                      style={{ background: c.value }}
                      aria-label={c.label}
                    />
                  ))}
                </div>
              )}

              {/* Primary actions FIRST and in their own row.
                  These used to sit last in a single flex-wrap row, so on a
                  phone the three secondary buttons filled row one and Clear
                  and Done wrapped to row two — straight off the bottom of the
                  screen, with `touch-action: none` on the root meaning they
                  could not even be scrolled to. The two controls the game
                  cannot be played without now come first and never wrap. */}
              {/* `sticky bottom-0` inside the scrolling column: Done is the
                  one control the game cannot proceed without, so it stays on
                  screen no matter how tall the rest of the layout runs or how
                  much browser chrome a mobile in-app webview steals. The
                  backdrop keeps the canvas from showing through as content
                  scrolls underneath. */}
              {/* z-50: above any event's GestureSurface (z-30/40) — Done is
                  the one control the game cannot proceed without, and a
                  non-blocking event must never be able to cover it. */}
              <div className="sticky bottom-0 z-50 -mx-4 px-4 py-3 flex items-center justify-center gap-3 bg-gradient-to-t from-background via-background to-transparent">
                <Button
                  variant="outline"
                  onClick={handleClear}
                  disabled={isRecognizing || status !== 'idle'}
                  className="gap-2 flex-1 max-w-[8rem]"
                >
                  <Eraser className="w-4 h-4" /> Clear
                </Button>
                {/* Visually dominant: it is the primary action on the screen. */}
                <Button
                  size="lg"
                  onClick={() => void handleDone()}
                  className="gap-2 flex-[2] max-w-[14rem] text-base font-black shadow-lg shadow-primary/30"
                  disabled={status === 'success' || status === 'error' || isRecognizing}
                >
                  {isRecognizing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Check className="w-5 h-5" />
                  )}
                  {isRecognizing ? 'Checking…' : 'Done'}
                </Button>
              </div>

              {studio && (
                <div className="shrink-0 rounded-lg border border-primary/25 bg-card/70 p-2 space-y-2">
                  <p role="status" className="text-[11px] text-muted-foreground"><span className="font-bold text-primary">Draw Studio · </span>{studioNote}</p>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" disabled={isRecognizing || status !== 'idle'} onClick={() => {
                      if (canvasRef.current?.undo()) setStudioNote('Last stroke removed. Keep going!');
                      else setStudioNote('Nothing left to undo.');
                    }}>Undo stroke</Button>
                    <label className="flex flex-1 min-w-0 items-center gap-2 text-xs">Ink <input aria-label="Ink thickness" className="min-w-0 w-full accent-primary" type="range" min={4} max={24} value={penWidth} onChange={(e) => setPenWidth(Number(e.target.value))}/></label>
                  </div>
                  <StudioGoalMeter mode="draw" correct={count}/>
                </div>
              )}
              {/* Secondary controls — safe to wrap or be scrolled past. */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => currentWord && speakMuted(currentWord.word)}
                  className="gap-2"
                >
                  <Volume2 className="w-4 h-4" /> Listen
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const next = !showGhost;
                    setShowGhost(next);
                    localStorage.setItem(TRACE_GUIDE_KEY, String(next));
                  }}
                  className="gap-2"
                  title="Faint outline of the word on the canvas"
                >
                  {showGhost ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  Trace guide
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAutoSpeak((v) => !v)}
                  className="gap-2"
                  title="Auto-speak the word when it loads"
                >
                  {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  Quip
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpanded((v) => !v)}
                  className="gap-2"
                  title="Expand the canvas"
                >
                  {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  {expanded ? 'Collapse' : 'Expand'}
                </Button>
              </div>

              {/* z-50 for the same reason as the Clear/Done bar above: the
                  typed-confirm fallback inside here is a real answer path
                  and must win stacking over any event surface. */}
              <div className="relative z-50">
              {/* Status area */}
              <AnimatePresence>
                {/* Voice confirm banner (voice mode only) */}
                {voiceConfirmEnabled && awaitingVoice && (
                  <motion.div
                    key="awaiting-voice"
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/8 px-5 py-3"
                  >
                    <span className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-primary animate-pulse">
                      <Mic className="w-4 h-4" />
                      Now say the word!
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                      Speak to confirm your drawing
                    </span>
                  </motion.div>
                )}

                {/* Typed fallback for "say the word" — auto-shown after repeated
                    empty/failed sessions (mic likely stolen by a phone call),
                    also reachable manually via the "Type instead" link below. */}
                {voiceConfirmEnabled && showTypedConfirm && (
                  <motion.div
                    key="typed-confirm"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col items-center gap-1.5 w-full max-w-xs mx-auto"
                  >
                    {micLikelyBlockedDraw && (
                      <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest text-center">
                        Mic seems unavailable (on a call?) — type instead
                      </span>
                    )}
                    <div className="flex gap-2 w-full">
                      <Input
                        value={typedConfirm}
                        onChange={(e) => setTypedConfirm(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && submitTypedConfirm()}
                        placeholder="Type the word…"
                        className="flex-1 font-mono"
                      />
                      <Button size="default" onClick={submitTypedConfirm} disabled={!typedConfirm.trim()}>
                        Check
                      </Button>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
              </div>
              <AnimatePresence>
                {/* Mic status (voice mode only, when not awaiting) */}
                {voiceConfirmEnabled && !awaitingVoice && !showTypedConfirm && (
                  <motion.div
                    key="mic-status"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-1 pt-1"
                  >
                    {isListening ? (
                      <span className="flex items-center gap-1.5 text-xs text-primary animate-pulse">
                        <Mic className="w-3.5 h-3.5" />
                        <span className="font-mono uppercase tracking-widest">Listening…</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground/50">
                        <MicOff className="w-3.5 h-3.5" />
                        <span className="font-mono uppercase tracking-widest">Say the word</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowTypedConfirm(true)}
                      className="flex items-center gap-1 text-[10px] font-mono text-muted-foreground opacity-60 hover:opacity-100 transition-opacity"
                    >
                      <Keyboard className="w-3 h-3" /> Type instead
                    </button>
                  </motion.div>
                )}

                {/* Vision mode hint */}
                {!voiceConfirmEnabled && !isRecognizing && status === 'idle' && (
                  <motion.div
                    key="vision-hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center gap-1.5 pt-1"
                  >
                    <ScanText className="w-3.5 h-3.5 text-muted-foreground/40" />
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/40">
                      AI checks your drawing
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {status === 'success' && (
                <p className="text-center text-sm text-primary font-bold animate-pulse">Correct! ✨</p>
              )}
              {status === 'error' && (
                <p className="text-center text-sm text-destructive font-bold">Not quite, try again!</p>
              )}
            </motion.div>
          ) : (
            /* ── Game over screen ──────────────────────────────────────── */
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center w-full max-w-sm space-y-8 px-4"
            >
              <div>
                <h2 className="text-4xl font-black text-destructive uppercase tracking-widest">
                  {kit?.copy.onGameOver ?? 'Game Over'}
                </h2>
                <p className="text-muted-foreground mt-1">
                  You drew {count} word{count !== 1 ? 's' : ''}.
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-8">
                <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Final Score</div>
                <div className="game-word text-7xl font-black word-glow" style={{ color: 'var(--word-color)' }}>
                  {count}
                </div>
              </div>

              {/* The words that cost lives, so the run ends with something
                  actionable rather than just a number. */}
              {(() => {
                const s = summarise(sessionLogRef.current);
                if (s.missed.length === 0) return null;
                return (
                  <div className="bg-card border border-border rounded-xl p-4 text-left space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Worth another look
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {s.missed.slice(0, 10).map((w) => (
                        <span key={w} className="px-2 py-1 rounded-md bg-muted text-xs font-medium">
                          {w}
                        </span>
                      ))}
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-snug">
                      These will come back sooner than words you already know.
                    </p>
                  </div>
                );
              })()}
              {!userId && (
                <p className="text-sm text-muted-foreground text-center">
                  Guest progress stays on this device. Add an optional alias on Home.
                </p>
              )}
              <div className="space-y-3">
                <Button
                  size="lg"
                  className="w-full h-14 text-lg font-bold uppercase tracking-widest"
                  onClick={() => {
                    celebration.resetMatch();
                    setCount(0);
                    setLives(3);
                    setWordIndex(0);
                    setStatus('idle');
                    setGameOver(false);
                    sessionLogRef.current = [];
                    recentRef.current = [];
                    canvasRef.current?.clear();
                  }}
                >
                  <RotateCcw className="w-5 h-5 mr-2" /> Play Again
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full h-14 text-lg font-bold uppercase tracking-widest bg-transparent"
                  onClick={goHome}
                >
                  <Home className="w-5 h-5 mr-2" /> Main Menu
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── 2x boost timer ───────────────────────────────────────────────── */}
      {celebration.boostActive && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 bg-orange-400/15 border border-orange-400/30 rounded-full px-3 py-1.5 backdrop-blur-sm cursor-help">
              <Timer className="w-3.5 h-3.5 text-orange-400" />
              <span className="text-xs font-mono font-bold text-orange-400 tabular-nums">
                {Math.floor(celebration.boostTimeLeft / 60)}:{(celebration.boostTimeLeft % 60).toString().padStart(2, '0')}
              </span>
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest">2x</span>
            </div>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p className="text-xs">2x Token Boost! 4 tokens per word. Keep going!</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
