import { lazy, Suspense } from 'react';
import { LokLinguMark } from '@/components/lok-lingu-mark';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ErrorBoundary } from '@/components/error-boundary';
import NotFound from '@/pages/not-found';
import { LensHost } from './components/lens-host';
import { Route, Switch, Router as WouterRouter } from 'wouter';

import { Layout } from './components/layout';
import Home from './pages/home';
import { LokUpdaterProvider } from '@/hooks/use-lok-updater';
const PhraseMissions = lazy(() => import('./pages/phrase-missions'));
const Phrasebook = lazy(() => import('./pages/phrasebook'));
const DailyDeck = lazy(() => import('./pages/daily-deck'));
const Workspaces = lazy(() => import('./pages/workspaces'));
const StudyDesk = lazy(() => import('./pages/study-desk'));
const Updates = lazy(() => import('./pages/updates'));
const EverydayNumbers = lazy(() => import('./pages/everyday-numbers'));
const DecimalLab = lazy(() => import('./pages/decimal-lab'));
const NumberDictation = lazy(() => import('./pages/number-dictation'));
const Numbers = lazy(() => import('./pages/numbers'));
const Game = lazy(() => import('./pages/game'));
const Draw = lazy(() => import('./pages/draw'));
const Leaderboard = lazy(() => import('./pages/leaderboard'));
const Stats = lazy(() => import('./pages/stats'));
const PalStudio = lazy(() => import('./pages/pal-studio'));
const Themes = lazy(() => import('./pages/themes'));
const Celebrations = lazy(() => import('./pages/celebrations'));
const Explore = lazy(() => import('./pages/explore'));
const Inventory = lazy(() => import('./pages/inventory'));
const Roadmap = lazy(() => import('./pages/roadmap'));
const JournalPage = lazy(() => import('./pages/journal').then(m => ({default:m.JournalPage})));
const LibraryPage = lazy(() => import('./pages/library'));
const LokSetsPage = lazy(() => import('./pages/loksets'));
const CanvasDesignPage = lazy(() => import('./pages/canvas-design').then(m => ({default:m.CanvasDesignPage})));
const OnboardingPage = lazy(() => import('./pages/onboarding').then(m => ({default:m.OnboardingPage})));
const AdventuresPage = lazy(() => import('./pages/adventures'));
const RecallPage = lazy(() => import('./pages/recall'));
const Integrations = lazy(() => import('./pages/integrations'));
const SettingsPage = lazy(() => import('./pages/settings'));
import { LiquidGlassCursor } from '@/components/liquid-glass-cursor';
import { SeasonLayer } from '@/components/season-layer';
import { useCursorCosmetics } from '@/hooks/use-cursor-cosmetics';
import { useTheme } from '@/hooks/use-theme';
import { useCustomFonts } from '@/hooks/use-custom-fonts';
import { DevOverlay } from '@/components/dev-overlay';
import { installDevCapture } from '@/lib/dev-mode';

// Mirrors console errors and uncaught failures into the in-app dev log.
// Installed at module scope so nothing is missed during first render.
installDevCapture();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  // Applies the saved theme class to <html> for every route. Previously only
  // pages that happened to call useTheme did this, so /game and /draw — the
  // two screens you actually play on — always rendered in the default theme.
  useTheme();
  // Re-applies any saved custom font override on every route. Without
  // this, the override only took effect while the Font Overrides panel
  // (several taps deep on the home screen) happened to be mounted — a
  // hard refresh, or opening /game directly, silently dropped back to
  // the theme's default font with no indication anything had reverted.
  useCustomFonts();
  const { glassId, trailId, isActive } = useCursorCosmetics();
  return (
    <Layout>
      <Suspense fallback={<div role="status" className="min-h-48 flex flex-col items-center justify-center gap-3 text-muted-foreground text-sm"><LokLinguMark className="w-14 h-14 text-foreground motion-safe:animate-pulse" /><span>Loading learning arcade…</span></div>}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/game" component={Game} />
        <Route path="/phrases" component={Phrasebook} />
        <Route path="/phrases/missions" component={PhraseMissions} />
        <Route path="/study" component={StudyDesk} />
        <Route path="/study/deck" component={DailyDeck} />
        <Route path="/study/workspaces" component={Workspaces} />
        <Route path="/updates" component={Updates} />
        <Route path="/numbers/everyday" component={EverydayNumbers} />
        <Route path="/numbers/decimals" component={DecimalLab} />
        <Route path="/numbers/listen" component={NumberDictation} />
        <Route path="/numbers" component={Numbers} />
        <Route path="/draw" component={Draw} />
        <Route path="/adventures" component={AdventuresPage} />
        <Route path="/vault">{() => <RecallPage key="vault" />}</Route>
        <Route path="/rush">{() => <RecallPage key="rush" rush />}</Route>
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/stats" component={Stats} />
        <Route path="/pal-studio" component={PalStudio} />
        <Route path="/themes" component={Themes} />
        <Route path="/celebrations" component={Celebrations} />
        <Route path="/explore" component={Explore} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/roadmap" component={Roadmap} />
        <Route path="/journal" component={JournalPage} />
        <Route path="/library" component={LibraryPage} />
        <Route path="/loksets" component={LokSetsPage} />
        <Route path="/canvas-design" component={CanvasDesignPage} />
        {/* Wrapped rather than passed directly: wouter hands a component
            router props, which don't match the optional onDone prop used
            when the tour is overlaid on home. */}
        <Route path="/onboarding">{() => <OnboardingPage />}</Route>
        <Route path="/settings" component={SettingsPage} />
        <Route path="/integrations" component={Integrations} />
        <Route component={NotFound} />
      </Switch>
      </Suspense>
      {/* Sibling of the Switch, like LiquidGlassCursor — this is the one
          position that still renders on /game and /draw, where Layout
          early-returns a bare fragment. */}
      <SeasonLayer />
      <LiquidGlassCursor glassId={glassId} trailId={trailId} isActive={isActive} />
      <DevOverlay />
      <LensHost />
    </Layout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <LokUpdaterProvider><Router /></LokUpdaterProvider>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
