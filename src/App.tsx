import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { Info, X } from 'lucide-react';
import { AboutView } from './components/AboutView';
import { AccountView } from './components/AccountView';
import { AddAppView } from './components/AddAppView';
import { AppDetailView } from './components/AppDetailView';
import { ContactView } from './components/ContactView';
import { DownloadGateModal } from './components/DownloadGateModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LandingView } from './components/LandingView';
import { LoginView } from './components/LoginView';
import { SeasonBanner } from './components/SeasonBanner';
import { SeasonDecor } from './components/SeasonDecor';
import { loadPublishedApps } from './services/appsService';
import { loadRatingSummaries } from './services/reviewsService';
import {
  EMPTY_STATS_SNAPSHOT,
  loadAppStats,
  recordAppVisit,
  recordDownload,
  recordSiteVisit,
  subscribeToSiteStats,
  type StatsSnapshot,
} from './services/statsService';
import {
  loadUserProfile,
  recordUserDownload,
  signOutUser,
  subscribeToAuthState,
} from './services/authService';
import { subscribeThemeSettings } from './services/themeService';
import type {
  AppEntry,
  CategoryFilter,
  PlatformFilter,
  RatingSummaryMap,
  RouteState,
  UserProfile,
} from './types/app';
import {
  evaluateDownloadAccess,
  formatArabicConsoleError,
  type DownloadAccessResult,
} from './utils/access';
import { buildHashRoute, isSafeHttpUrl, parseRoute } from './utils/apps';
import {
  applyThemeToDocument,
  cacheSeason,
  getInitialTheme,
  type ThemeSettings,
} from './utils/theme';

interface DownloadGateState {
  state: Exclude<DownloadAccessResult, { status: 'allowed' }>;
  app: AppEntry;
}

function NazzelShell() {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined'
      ? parseRoute(window.location.pathname, window.location.hash)
      : { view: 'landing' },
  );
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [ratingSummaries, setRatingSummaries] = useState<RatingSummaryMap>({});
  const [stats, setStats] = useState<StatsSnapshot>(EMPTY_STATS_SNAPSHOT);
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [downloadGate, setDownloadGate] = useState<DownloadGateState | null>(null);
  const [theme, setTheme] = useState<ThemeSettings>(getInitialTheme);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('الكل');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformFilter>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== undefined) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== undefined) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await loadPublishedApps();
      setApps(result.apps);
    } catch (fetchError) {
      console.error(formatArabicConsoleError('تعذّر تحميل التطبيقات في الواجهة', fetchError));
      setError('تحقق من اتصالك بالإنترنت وحاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshRatings = useCallback(async () => {
    const summaries = await loadRatingSummaries();
    setRatingSummaries(summaries);
  }, []);

  useEffect(() => {
    void refreshRatings();
  }, [refreshRatings]);

  useEffect(() => {
    recordSiteVisit();
    // عدّاد الموقع: قراءة حية لمستند stats/site نفسه (الـ list على المجموعة مرفوض بالقواعد).
    const unsubscribe = subscribeToSiteStats((site) => {
      setStats((previous) => ({ ...previous, site }));
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // عدّادات التطبيقات: مستند stats/{appId} لكل تطبيق، بعد ما التطبيقات تتحمّل.
  useEffect(() => {
    if (apps.length === 0) {
      return;
    }
    let active = true;
    void loadAppStats(apps.map((entry) => entry.id)).then((appStats) => {
      if (!active) {
        return;
      }
      setStats((previous) => ({ ...previous, apps: appStats }));
    });
    return () => {
      active = false;
    };
  }, [apps]);

  useEffect(() => {
    if (route.view === 'app') {
      recordAppVisit(route.appId);
    }
  }, [route]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady) {
      return;
    }
    void fetchApps();
  }, [authReady, fetchApps]);

  useEffect(() => {
    applyThemeToDocument(getInitialTheme());
    const unsubscribe = subscribeThemeSettings((result) => {
      setTheme(result.theme);
      applyThemeToDocument(result.theme);
      cacheSeason(result.theme.season);
      if (result.theme.bannerActive) {
        setBannerDismissed(false);
      }
    });
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authReady || !currentUser) {
      setUserProfile(null);
      setProfileLoading(false);
      return;
    }

    let active = true;
    setProfileLoading(true);
    void loadUserProfile(currentUser).then((profile) => {
      if (!active) {
        return;
      }
      setUserProfile(profile);
      setProfileLoading(false);
    });

    return () => {
      active = false;
    };
  }, [authReady, currentUser]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    // Migrate initial non-root pathname URLs into hash routes so refreshes always restore the view.
    if (!window.location.hash && window.location.pathname !== '/') {
      const initialRoute = parseRoute(window.location.pathname, '');
      window.history.replaceState(null, '', `/${buildHashRoute(initialRoute)}`);
    } else if (!window.location.hash) {
      window.history.replaceState(null, '', '/#/');
    }

    const syncRoute = () => {
      setRoute(parseRoute(window.location.pathname, window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigate = useCallback((nextRoute: RouteState, replace = false) => {
    const targetHash = buildHashRoute(nextRoute);
    if (window.location.hash !== targetHash) {
      if (replace) {
        window.history.replaceState(null, '', `/${targetHash}`);
      } else {
        window.location.hash = targetHash;
      }
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startVerifiedDownload = useCallback(
    (app: AppEntry, userOverride?: User | null) => {
      const targetUser = userOverride ?? currentUser;
      if (targetUser) {
        void recordUserDownload(
          targetUser,
          { id: app.id, nameAr: app.nameAr },
          userProfile,
        ).then((updatedProfile) => {
          setUserProfile(updatedProfile);
        });
      }

      if (app.downloadUrl && isSafeHttpUrl(app.downloadUrl)) {
        const link = document.createElement('a');
        link.href = app.downloadUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        recordDownload(app.id);
        showToast(`بدأ تجهيز تحميل «${app.nameAr}» من الرابط الرسمي.`);
        return;
      }

      showToast(
        `ملف التثبيت المباشر لتطبيق «${app.nameAr}» قيد الإعداد حالياً.`,
      );
    },
    [currentUser, showToast, userProfile],
  );

  const handleDownloadApp = useCallback(
    (app: AppEntry) => {
      const access = evaluateDownloadAccess(currentUser);
      if (access.status !== 'allowed') {
        setDownloadGate({ state: access, app });
        return;
      }
      startVerifiedDownload(app);
    },
    [currentUser, startVerifiedDownload],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (route.view !== 'apps' && value.trim()) {
        navigate({ view: 'apps' });
      }
    },
    [route.view, navigate],
  );

  const handleSearchSubmit = useCallback(() => {
    if (route.view !== 'apps') {
      navigate({ view: 'apps' });
    }
    window.setTimeout(() => {
      const catalog = document.getElementById('apps-catalog');
      catalog?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, [route.view, navigate]);

  const isAppsLoading = !authReady || loading;

  const selectedApp =
    route.view === 'app'
      ? apps.find((entry) => entry.id === route.appId)
      : undefined;

  useEffect(() => {
    if (route.view === 'app' && authReady && !loading && !selectedApp) {
      navigate({ view: 'landing' }, true);
    }
  }, [route.view, authReady, loading, selectedApp, navigate]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutUser();
      setDownloadGate(null);
      showToast('تم تسجيل الخروج بنجاح.');
    } catch (signOutError) {
      console.error(formatArabicConsoleError('فشل تسجيل الخروج', signOutError));
      showToast('حصل خطأ أثناء تسجيل الخروج، حاول مرة أخرى.');
    }
  }, [showToast]);

  const handleAuthSuccess = useCallback(
    (mode: 'signin' | 'signup') => {
      showToast(
        mode === 'signup'
          ? 'تم إنشاء حسابك — تقدر تحمّل التطبيقات دلوقتي.'
          : 'تم تسجيل الدخول بنجاح.',
      );
      navigate({ view: 'apps' });
    },
    [navigate, showToast],
  );

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[var(--nazzel-text)]">
      <SeasonDecor season={theme.season} seasonYear={theme.seasonYear} />

      {!bannerDismissed && theme.bannerActive && theme.bannerText && (
        <SeasonBanner
          theme={theme}
          onDismiss={() => setBannerDismissed(true)}
          onNavigate={navigate}
        />
      )}

      <Header
        logoText={theme.logoText}
        userEmail={currentUser?.email ?? null}
        onSignOut={() => void handleSignOut()}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {route.view === 'landing' && (
          <LandingView
            apps={apps}
            ratings={ratingSummaries}
            stats={stats.apps}
            site={stats.site}
            onBrowseApps={() => navigate({ view: 'apps' })}
            onAddApp={() => navigate({ view: 'add-app' })}
            onSelectApp={(appId) => navigate({ view: 'app', appId })}
            onDownloadApp={handleDownloadApp}
          />
        )}

        {route.view === 'apps' && (
          <HomeView
            apps={apps}
            ratings={ratingSummaries}
            stats={stats.apps}
            site={stats.site}
            loading={isAppsLoading}
            error={error}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedPlatform={selectedPlatform}
            onSelectCategory={setSelectedCategory}
            onSelectPlatform={setSelectedPlatform}
            onClearSearch={() => setSearchQuery('')}
            onRetry={() => void fetchApps()}
            onSelectApp={(appId) => navigate({ view: 'app', appId })}
            onDownloadApp={handleDownloadApp}
          />
        )}

        {route.view === 'app' && !isAppsLoading && selectedApp && (
          <AppDetailView
            app={selectedApp}
            rating={ratingSummaries[selectedApp.id]}
            stats={stats.apps[selectedApp.id]}
            currentUser={currentUser}
            userProfile={userProfile}
            onBack={() => navigate({ view: 'apps' })}
            onDownload={handleDownloadApp}
            onGoToLogin={() => navigate({ view: 'login' })}
            onReviewsChanged={() => void refreshRatings()}
            onProfileNameSaved={(name) => {
              setUserProfile((previous) =>
                previous ? { ...previous, displayName: name } : previous,
              );
            }}
          />
        )}

        {route.view === 'app' && (isAppsLoading || !selectedApp) && (
          <div className="mx-auto w-full max-w-4xl px-4 pt-12 pb-8 sm:px-6">
            <div className="nazzel-card p-8 animate-pulse space-y-6">
              <div className="flex items-center gap-5">
                <div className="h-20 w-20 rounded-[14px] bg-nazzel-green-soft" />
                <div className="space-y-3">
                  <div className="h-6 w-48 rounded bg-nazzel-green-soft" />
                  <div className="h-4 w-72 rounded bg-nazzel-bg" />
                </div>
              </div>
              <p className="text-sm font-semibold text-nazzel-muted">جاري تحميل بيانات التطبيق…</p>
              <div className="h-14 w-56 rounded-[12px] bg-nazzel-green-soft" />
            </div>
          </div>
        )}

        {route.view === 'contact' && (
          <ContactView
            authReady={authReady}
            currentUser={currentUser}
            userProfile={userProfile}
            onGoHome={() => navigate({ view: 'landing' })}
            onGoToLogin={() => navigate({ view: 'login' })}
          />
        )}

        {route.view === 'add-app' && (
          <AddAppView
            currentUser={currentUser}
            userProfile={userProfile}
            profileLoading={profileLoading}
            onGoHome={() => navigate({ view: 'landing' })}
            onGoToLogin={() => navigate({ view: 'login' })}
            onBrowseApps={() => navigate({ view: 'apps' })}
          />
        )}

        {route.view === 'about' && (
          <AboutView onGoHome={() => navigate({ view: 'apps' })} />
        )}

        {route.view === 'account' && (
          <AccountView
            authReady={authReady}
            currentUser={currentUser}
            userProfile={userProfile}
            profileLoading={profileLoading}
            apps={apps}
            onProfileUpdated={setUserProfile}
            onSignOut={handleSignOut}
            onGoHome={() => navigate({ view: 'landing' })}
            onGoToLogin={() => navigate({ view: 'login' })}
            onBrowseApps={() => navigate({ view: 'apps' })}
            onSelectApp={(appId) => navigate({ view: 'app', appId })}
          />
        )}

        {route.view === 'login' && (
          <LoginView
            logoText={theme.logoText}
            currentUser={currentUser}
            onAuthSuccess={handleAuthSuccess}
            onSignOut={handleSignOut}
            onGoHome={() => navigate({ view: 'landing' })}
            onBrowseApps={() => navigate({ view: 'apps' })}
          />
        )}
      </main>

      <Footer
        logoText={theme.logoText}
        onNavigate={navigate}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      <DownloadGateModal
        gateState={downloadGate?.state ?? null}
        appName={downloadGate?.app.nameAr}
        onClose={() => setDownloadGate(null)}
        onGoToLogin={() => {
          setDownloadGate(null);
          navigate({ view: 'login' });
        }}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-[12px] bg-nazzel-header px-4 py-3.5 text-sm font-medium text-white shadow-[0_14px_34px_rgba(11,59,50,0.3)]"
        >
          <Info className="h-4 w-4 shrink-0 text-[var(--nazzel-accent)]" aria-hidden="true" />
          <span className="flex-1 leading-snug">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="إغلاق الإشعار"
            className="shrink-0 rounded-md p-1 text-white/70 transition-colors hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NazzelShell />
    </ErrorBoundary>
  );
}
