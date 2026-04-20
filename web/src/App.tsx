import { lazy, Suspense, useEffect } from 'react';
import { KanbanBoard } from './components/board/KanbanBoard';
import { Header } from './components/layout/Header';
import { Toaster } from './components/ui/toaster';
import { KeyboardProvider } from './hooks/useKeyboard';
import { CommandPalette } from './components/layout/CommandPalette';
import { BulkActionsProvider } from './hooks/useBulkActions';
import { useTaskSync } from './hooks/useTaskSync';
import { TaskConfigProvider } from './contexts/TaskConfigContext';
import { WebSocketStatusProvider } from './contexts/WebSocketContext';
import { ViewProvider, useView } from './contexts/ViewContext';
import { AuthProvider } from './hooks/useAuth';
import { AuthGuard } from './components/auth';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { SkipToContent } from './components/shared/SkipToContent';
import { LiveAnnouncerProvider } from './components/shared/LiveAnnouncer';
import { FloatingChat } from './components/chat/FloatingChat';
import { SystemHealthBar } from './components/layout/SystemHealthBar';
import { useI18n } from './contexts/I18nContext';

// Lazy-load ActivityFeed and BacklogPage to keep initial bundle small
const ActivityFeed = lazy(() =>
  import('./components/activity/ActivityFeed').then((mod) => ({
    default: mod.ActivityFeed,
  }))
);

const BacklogPage = lazy(() =>
  import('./components/backlog/BacklogPage').then((mod) => ({
    default: mod.BacklogPage,
  }))
);

const ArchivePage = lazy(() =>
  import('./components/archive/ArchivePage').then((mod) => ({
    default: mod.ArchivePage,
  }))
);

const TemplatesPage = lazy(() =>
  import('./components/templates/TemplatesPage').then((mod) => ({
    default: mod.TemplatesPage,
  }))
);

const WorkflowsPage = lazy(() =>
  import('./components/workflows/WorkflowsPage').then((mod) => ({
    default: mod.WorkflowsPage,
  }))
);

const DriftMonitor = lazy(() =>
  import('./components/drift/DriftMonitor').then((mod) => ({
    default: mod.DriftMonitor,
  }))
);

const DecisionExplorer = lazy(() =>
  import('./components/decisions/DecisionExplorer').then((mod) => ({
    default: mod.DecisionExplorer,
  }))
);

const ScoringProfiles = lazy(() =>
  import('./components/scoring/ScoringProfiles').then((mod) => ({
    default: mod.ScoringProfiles,
  }))
);

const PolicyManager = lazy(() =>
  import('./components/policies/PolicyManager').then((mod) => ({
    default: mod.PolicyManager,
  }))
);

/** Renders the current view (board, activity feed, or backlog). */
function MainContent() {
  const { view, setView, navigateToTask } = useView();
  const { t } = useI18n();

  if (view === 'activity') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingActivityFeed')}</span>
          </div>
        }
      >
        <ActivityFeed
          onBack={() => setView('board')}
          onTaskClick={(taskId) => navigateToTask(taskId)}
        />
      </Suspense>
    );
  }

  if (view === 'backlog') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingBacklog')}</span>
          </div>
        }
      >
        <BacklogPage onBack={() => setView('board')} />
      </Suspense>
    );
  }

  if (view === 'archive') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingArchive')}</span>
          </div>
        }
      >
        <ArchivePage onBack={() => setView('board')} />
      </Suspense>
    );
  }

  if (view === 'templates') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingTemplates')}</span>
          </div>
        }
      >
        <TemplatesPage onBack={() => setView('board')} />
      </Suspense>
    );
  }

  if (view === 'workflows') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingWorkflows')}</span>
          </div>
        }
      >
        <WorkflowsPage onBack={() => setView('board')} />
      </Suspense>
    );
  }

  if (view === 'drift') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingDriftMonitor')}</span>
          </div>
        }
      >
        <DriftMonitor onBack={() => setView('board')} />
      </Suspense>
    );
  }

  if (view === 'decisions') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingDecisions')}</span>
          </div>
        }
      >
        <DecisionExplorer onBack={() => setView('board')} />
      </Suspense>
    );
  }

  if (view === 'scoring') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingScoring')}</span>
          </div>
        }
      >
        <ScoringProfiles onBack={() => setView('board')} />
      </Suspense>
    );
  }

  if (view === 'policies') {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">{t('app.loadingPolicies')}</span>
          </div>
        }
      >
        <PolicyManager onBack={() => setView('board')} />
      </Suspense>
    );
  }

  return <KanbanBoard />;
}

export function AppTitleSync() {
  const { view } = useView();
  const { t } = useI18n();

  useEffect(() => {
    document.title = `${t(`app.pageTitles.${view}`)} - Veritas Kanban`;
  }, [t, view]);

  return null;
}

// Main app content (only rendered when authenticated)
function AppContent() {
  // Connect to WebSocket for real-time task updates
  const { isConnected, connectionState, reconnectAttempt } = useTaskSync();

  return (
    <WebSocketStatusProvider
      isConnected={isConnected}
      connectionState={connectionState}
      reconnectAttempt={reconnectAttempt}
    >
      <LiveAnnouncerProvider>
        <KeyboardProvider>
          <BulkActionsProvider>
            <TaskConfigProvider>
              <ViewProvider>
                <AppTitleSync />
                <div className="min-h-screen bg-background">
                  <SkipToContent />
                  <Header />
                  <SystemHealthBar />
                  <main id="main-content" className="mx-auto px-14 py-6" tabIndex={-1}>
                    <ErrorBoundary level="section">
                      <MainContent />
                    </ErrorBoundary>
                  </main>
                  <Toaster />
                  <CommandPalette />
                  <FloatingChat />
                </div>
              </ViewProvider>
            </TaskConfigProvider>
          </BulkActionsProvider>
        </KeyboardProvider>
      </LiveAnnouncerProvider>
    </WebSocketStatusProvider>
  );
}

function App() {
  return (
    <ErrorBoundary level="page">
      <AuthProvider>
        <AuthGuard>
          <AppContent />
        </AuthGuard>
        <Toaster />
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
