import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  Copy,
  Mail,
  Plus,
  ShieldCheck,
  Sparkles,
  Check,
  CalendarDays,
  BookOpen,
  ShoppingBasket,
  Activity,
  ChefHat,
  Cloud,
  CloudOff,
  ExternalLink,
  LogOut,
  RefreshCw,
  Timer,
  X,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ActiveTab,
  DayPlan,
  ManualGroceryItem,
  MealSlotType,
  MealTemplate,
  NutritionTargets,
  PricingConfig,
  Recipe,
} from './types/mealPlanner';
import { INITIAL_RECIPES } from './data/recipes';
import {
  buildTargetMatchedTemplate,
  instantiateTemplateForWeek,
  MEAL_TEMPLATES,
} from './data/templates';
import {
  formatWeekRangeLabel,
  getMondayOfCurrentWeek,
  getWeekDates,
} from './utils/dateUtils';
import { computeDayMacros, generateGroceryList, generateSundayPrepTasks } from './utils/groceryUtils';
import {
  DEFAULT_PRICING_CONFIG,
  convertLocalToBaseUsd,
  formatCurrency,
  getCurrencyOption,
  roundForCurrencyInput,
} from './utils/currencyUtils';
import MoltenMetal from '../components/MoltenMetal';
import { SoapBubbleMaterial } from '../components/soap-bubble';
import { BubbleButton } from './components/BubbleControls';
import { MaloxieMark } from './components/MaloxieMark';
import { IntroAuthGate } from './components/IntroAuthGate';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { useTranslation } from './i18n/LanguageContext';
import { CalendarView } from './components/CalendarView';
import { RecipeLibraryView } from './components/RecipeLibraryView';
import { GroceryListView } from './components/GroceryListView';
import { NutritionView } from './components/NutritionView';
import { PrepGuideView } from './components/PrepGuideView';
import { VisualHowToGuide } from './components/VisualHowToGuide';
import {
  ApplyTemplateModal,
  AssignMealModal,
  CustomRecipeModal,
  RecipeDetailModal,
} from './components/Modals';

import { MaloxieAiDrawer } from './components/MaloxieAiDrawer';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import type { MaloxieAction } from './utils/maloxieAiEngine';
import {
  DEFAULT_HABIT_REMINDERS,
  formatTimerClock,
  getExistingPushSubscription,
  getNotificationPermission,
  isPushBackendAvailable,
  isWebPushSupported,
  playTimerChime,
  REMINDER_FIRED_STORAGE_KEY,
  REMINDERS_STORAGE_KEY,
  requestNotificationPermission,
  sendAppNotification,
  sendServerTestPush,
  subscribeToServerWebPush,
  syncServerWebPushSchedule,
  TIMERS_STORAGE_KEY,
  unsubscribeFromServerWebPush,
  type HabitReminder,
  type KitchenTimer,
} from './utils/notifications';
import { downloadRemindersIcs } from './utils/calendarExport';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  switchGoogleAccount,
} from './firebase';
import {
  fetchCloudPlannerState,
  saveCloudPlannerState,
  subscribeToCloudPlannerState,
  upsertUserProfile,
  type PersistedState,
} from './utils/cloudSync';

const STORAGE_KEY = 'mise-meal-planner-v2';
const LEGACY_STORAGE_KEY = 'mise-meal-planner-v1';
const REMEMBERED_AUTH_KEY = 'maloxie-remembered-auth-v1';
const MALOXIE_LOGO = '/assets/aistudio/IMG_4277_e1118095.jpeg';
const MOLTEN_COLORS = ['#D9D0CB', '#908B6F', '#6A6754', '#B86B4B'];
const SUPPORT_EMAIL = 'maloxieforge@gmail.com';
const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Maloxie Meal Planner Support')}`;

interface RememberedAccountHint {
  uid: string;
  email: string | null;
  displayName: string | null;
}

function readRememberedAccount(): RememberedAccountHint | null {
  try {
    const raw = localStorage.getItem(REMEMBERED_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RememberedAccountHint>;
    if (parsed && typeof parsed.uid === 'string' && parsed.uid.length > 0) {
      return {
        uid: parsed.uid,
        email: typeof parsed.email === 'string' ? parsed.email : null,
        displayName: typeof parsed.displayName === 'string' ? parsed.displayName : null,
      };
    }
  } catch {
    // Ignore invalid storage
  }
  return null;
}

function createDefaultPersistedState(): PersistedState {
  return {
    planningHorizonWeeks: 2,
    daysMap: {},
    customRecipes: [],
    customTemplates: [],
    favoriteIds: [
      'miso-salmon-bowl',
      'herb-lemon-chicken-skillet',
      'berry-almond-overnight-oats',
      'coconut-lentil-dal',
    ],
    targets: {
      calories: 2000,
      protein: 150,
      carbs: 200,
      fat: 65,
      weeklyBudget: 120,
    },
    householdMultiplier: 1,
    checkedKeys: [],
    alreadyHaveKeys: [],
    clearedKeys: [],
    manualItems: [],
    completedPrepTaskIds: [],
    currencyCode: DEFAULT_PRICING_CONFIG.currencyCode,
    regionalPriceFactor: DEFAULT_PRICING_CONFIG.regionalPriceFactor,
    priceOverrides: {},
  };
}

const WORKSPACE_TABS: Array<{
  id: ActiveTab;
  label: string;
  navLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'calendar', label: 'Meal Calendar', navLabel: 'Calendar', icon: CalendarDays },
  { id: 'recipes', label: 'Recipe Library', navLabel: 'Recipes', icon: BookOpen },
  { id: 'grocery', label: 'Grocery List', navLabel: 'Grocery List', icon: ShoppingBasket },
  { id: 'nutrition', label: 'Nutrition & Targets', navLabel: 'Nutrition', icon: Activity },
  { id: 'prep', label: 'Prep & Kitchen Guide', navLabel: 'Prep Guide', icon: ChefHat },
];

export default function App() {
  const startMonday = useMemo(() => getMondayOfCurrentWeek(new Date()), []);
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const loadInitialState = (): PersistedState => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed && parsed.daysMap && parsed.targets) {
          return {
            planningHorizonWeeks: parsed.planningHorizonWeeks || 2,
            daysMap: parsed.daysMap,
            customRecipes: parsed.customRecipes || [],
            customTemplates: parsed.customTemplates || [],
            favoriteIds: parsed.favoriteIds || [
              'miso-salmon-bowl',
              'herb-lemon-chicken-skillet',
              'berry-almond-overnight-oats',
              'coconut-lentil-dal',
            ],
            targets: parsed.targets,
            householdMultiplier: parsed.householdMultiplier || 1,
            checkedKeys: parsed.checkedKeys || [],
            alreadyHaveKeys: parsed.alreadyHaveKeys || [],
            clearedKeys: parsed.clearedKeys || [],
            manualItems: parsed.manualItems || [],
            completedPrepTaskIds: parsed.completedPrepTaskIds || [],
            currencyCode: parsed.currencyCode || DEFAULT_PRICING_CONFIG.currencyCode,
            regionalPriceFactor:
              typeof parsed.regionalPriceFactor === 'number' && parsed.regionalPriceFactor > 0
                ? parsed.regionalPriceFactor
                : DEFAULT_PRICING_CONFIG.regionalPriceFactor,
            priceOverrides: parsed.priceOverrides || {},
          };
        }
      }

      // Preserve user-saved recipes & settings from legacy storage, but start with an empty calendar
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw) as Partial<PersistedState>;
        if (parsed && parsed.targets) {
          return {
            planningHorizonWeeks: parsed.planningHorizonWeeks || 2,
            daysMap: {},
            customRecipes: parsed.customRecipes || [],
            customTemplates: parsed.customTemplates || [],
            favoriteIds: parsed.favoriteIds || [
              'miso-salmon-bowl',
              'herb-lemon-chicken-skillet',
              'berry-almond-overnight-oats',
              'coconut-lentil-dal',
            ],
            targets: parsed.targets,
            householdMultiplier: parsed.householdMultiplier || 1,
            checkedKeys: [],
            alreadyHaveKeys: [],
            clearedKeys: [],
            manualItems: parsed.manualItems || [],
            completedPrepTaskIds: [],
            currencyCode: parsed.currencyCode || DEFAULT_PRICING_CONFIG.currencyCode,
            regionalPriceFactor:
              typeof parsed.regionalPriceFactor === 'number' && parsed.regionalPriceFactor > 0
                ? parsed.regionalPriceFactor
                : DEFAULT_PRICING_CONFIG.regionalPriceFactor,
            priceOverrides: parsed.priceOverrides || {},
          };
        }
      }
    } catch {
      // Fallback to empty calendar state
    }

    return createDefaultPersistedState();
  };

  const { t, intlLocale } = useTranslation();
  const [initial] = useState<PersistedState>(loadInitialState);

  const tabMeta = useMemo(
    () =>
      WORKSPACE_TABS.map((tab) => ({
        ...tab,
        navLabel:
          tab.id === 'calendar'
            ? t.nav.calendarShort
            : tab.id === 'recipes'
            ? t.nav.recipesShort
            : tab.id === 'grocery'
            ? t.nav.groceryShort
            : tab.id === 'nutrition'
            ? t.nav.nutritionShort
            : t.nav.prepShort,
        label:
          tab.id === 'calendar'
            ? t.nav.calendarFull
            : tab.id === 'recipes'
            ? t.nav.recipesFull
            : tab.id === 'grocery'
            ? t.nav.groceryFull
            : tab.id === 'nutrition'
            ? t.nav.nutritionFull
            : t.nav.prepFull,
      })),
    [t]
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');
  const [guideOpen, setGuideOpen] = useState(false);
  const [planningHorizonWeeks, setPlanningHorizonWeeks] = useState<number>(
    initial.planningHorizonWeeks
  );
  const [activeWeekIndex, setActiveWeekIndex] = useState<number>(0);
  const [daysMap, setDaysMap] = useState<Record<string, DayPlan>>(initial.daysMap);
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>(initial.customRecipes);
  const [customTemplates, setCustomTemplates] = useState<MealTemplate[]>(
    initial.customTemplates
  );
  const [favoriteIdsArr, setFavoriteIdsArr] = useState<string[]>(initial.favoriteIds);
  const [targets, setTargets] = useState<NutritionTargets>(initial.targets);
  const [householdMultiplier, setHouseholdMultiplier] = useState<number>(
    initial.householdMultiplier
  );
  const [checkedKeysArr, setCheckedKeysArr] = useState<string[]>(initial.checkedKeys);
  const [alreadyHaveKeysArr, setAlreadyHaveKeysArr] = useState<string[]>(
    initial.alreadyHaveKeys
  );
  const [clearedKeysArr, setClearedKeysArr] = useState<string[]>(initial.clearedKeys);
  const [manualItems, setManualItems] = useState<ManualGroceryItem[]>(
    initial.manualItems
  );
  const [completedPrepIdsArr, setCompletedPrepIdsArr] = useState<string[]>(
    initial.completedPrepTaskIds
  );
  const [currencyCode, setCurrencyCode] = useState<string>(
    initial.currencyCode || DEFAULT_PRICING_CONFIG.currencyCode
  );
  const [regionalPriceFactor, setRegionalPriceFactor] = useState<number>(
    initial.regionalPriceFactor || DEFAULT_PRICING_CONFIG.regionalPriceFactor
  );
  const [priceOverrides, setPriceOverrides] = useState<Record<string, number>>(
    initial.priceOverrides || {}
  );

  // Modals & transient state
  const [assignModalTarget, setAssignModalTarget] = useState<{
    date: string;
    slot: MealSlotType;
  } | null>(null);
  const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null);
  const [customMealOpen, setCustomMealOpen] = useState(false);
  const [customMealMode, setCustomMealMode] = useState<'manual' | 'import'>('manual');
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Kitchen prep timers & habit notification state
  const [timers, setTimers] = useState<KitchenTimer[]>(() => {
    try {
      const raw = localStorage.getItem(TIMERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as KitchenTimer[];
        if (Array.isArray(parsed)) {
          return parsed.map((t) => {
            if (t.running && t.endsAtMs) {
              const rem = Math.max(0, Math.ceil((t.endsAtMs - Date.now()) / 1000));
              return { ...t, remainingSeconds: rem, running: rem > 0 };
            }
            return t;
          });
        }
      }
    } catch {
      // Ignore invalid timer storage
    }
    return [];
  });

  const [habitReminders, setHabitReminders] = useState<HabitReminder[]>(() => {
    try {
      const raw = localStorage.getItem(REMINDERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HabitReminder[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore invalid reminder storage
    }
    return DEFAULT_HABIT_REMINDERS;
  });

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => getNotificationPermission());
  const [pushBackendAvailable, setPushBackendAvailable] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);

  // Cloud account sync state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [rememberedAccount, setRememberedAccount] = useState<RememberedAccountHint | null>(
    readRememberedAccount
  );
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const [signInNeedsNewTab, setSignInNeedsNewTab] = useState(false);
  const [signInIssueMessage, setSignInIssueMessage] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const cloudDocExistsRef = useRef(false);
  const cloudInitialSyncDoneRef = useRef(false);
  const suppressNextCloudPushRef = useRef(false);
  const previousAuthUidRef = useRef<string | null>(null);
  const signInAttemptRef = useRef(0);
  const signInCancelCountRef = useRef(0);
  const signInWatchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const signInReleaseRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isEmbedded = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const isStandaloneSignInTab = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('signin') === '1';
  }, []);

  const newTabSignInUrl = useMemo(() => {
    if (typeof window === 'undefined') return '?signin=1';
    const url = new URL(window.location.href);
    url.searchParams.set('signin', '1');
    return url.toString();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const applyPersistedState = useCallback((remote: PersistedState) => {
    setPlanningHorizonWeeks(remote.planningHorizonWeeks || 2);
    setDaysMap(remote.daysMap || {});
    setCustomRecipes(remote.customRecipes || []);
    setCustomTemplates(remote.customTemplates || []);
    setFavoriteIdsArr(remote.favoriteIds || []);
    setTargets(remote.targets);
    setHouseholdMultiplier(remote.householdMultiplier || 1);
    setCheckedKeysArr(remote.checkedKeys || []);
    setAlreadyHaveKeysArr(remote.alreadyHaveKeys || []);
    setClearedKeysArr(remote.clearedKeys || []);
    setManualItems(remote.manualItems || []);
    setCompletedPrepIdsArr(remote.completedPrepTaskIds || []);
    setCurrencyCode(remote.currencyCode || DEFAULT_PRICING_CONFIG.currencyCode);
    setRegionalPriceFactor(
      typeof remote.regionalPriceFactor === 'number' && remote.regionalPriceFactor > 0
        ? remote.regionalPriceFactor
        : DEFAULT_PRICING_CONFIG.regionalPriceFactor
    );
    setPriceOverrides(remote.priceOverrides || {});
  }, []);

  const pricing: PricingConfig = useMemo(
    () => ({
      currencyCode,
      regionalPriceFactor,
      priceOverrides,
    }),
    [currencyCode, regionalPriceFactor, priceOverrides]
  );

  const currentPayload: PersistedState = useMemo(
    () => ({
      planningHorizonWeeks,
      daysMap,
      customRecipes,
      customTemplates,
      favoriteIds: favoriteIdsArr,
      targets,
      householdMultiplier,
      checkedKeys: checkedKeysArr,
      alreadyHaveKeys: alreadyHaveKeysArr,
      clearedKeys: clearedKeysArr,
      manualItems,
      completedPrepTaskIds: completedPrepIdsArr,
      currencyCode,
      regionalPriceFactor,
      priceOverrides,
    }),
    [
      planningHorizonWeeks,
      daysMap,
      customRecipes,
      customTemplates,
      favoriteIdsArr,
      targets,
      householdMultiplier,
      checkedKeysArr,
      alreadyHaveKeysArr,
      clearedKeysArr,
      manualItems,
      completedPrepIdsArr,
      currencyCode,
      regionalPriceFactor,
      priceOverrides,
    ]
  );

  const latestPayloadRef = useRef<PersistedState>(currentPayload);
  latestPayloadRef.current = currentPayload;

  // Gate check: signed-in Google user OR active Demo session
  const hasEnteredWorkspace = Boolean(user) || isDemoMode;

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(TIMERS_STORAGE_KEY, JSON.stringify(timers));
    } catch {
      // Ignore storage quota errors
    }
  }, [timers]);

  useEffect(() => {
    try {
      localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(habitReminders));
    } catch {
      // Ignore storage quota errors
    }
  }, [habitReminders]);

  useEffect(() => {
    const onOfflineReady = () => {
      showToast('Maloxie is cached for offline use');
    };
    window.addEventListener('maloxie:offline-ready', onOfflineReady);
    return () => window.removeEventListener('maloxie:offline-ready', onOfflineReady);
  }, []);

  // Countdown tick for running timers
  const hasRunningTimer = timers.some((t) => t.running);
  useEffect(() => {
    if (!hasRunningTimer) return;
    const id = setInterval(() => {
      const now = Date.now();
      const finishedLabels: string[] = [];
      setTimers((prev) =>
        prev.map((timer) => {
          if (!timer.running || !timer.endsAtMs) return timer;
          const remaining = Math.max(0, Math.ceil((timer.endsAtMs - now) / 1000));
          if (remaining === 0) {
            if (!timer.completedNotified) {
              finishedLabels.push(timer.label);
            }
            return {
              ...timer,
              remainingSeconds: 0,
              running: false,
              endsAtMs: null,
              completedNotified: true,
            };
          }
          if (remaining === timer.remainingSeconds) return timer;
          return { ...timer, remainingSeconds: remaining };
        })
      );

      if (finishedLabels.length > 0) {
        playTimerChime();
        finishedLabels.forEach((label) => {
          showToast(`Timer complete: ${label}`);
          void sendAppNotification({
            title: 'Timer Complete — Maloxie',
            body: `${label} is finished.`,
            tag: `timer-${label}`,
          });
        });
      }
    }, 500);
    return () => clearInterval(id);
  }, [hasRunningTimer]);

  // Scheduled habit & meal reminder checker
  useEffect(() => {
    const checkReminders = () => {
      const enabled = habitReminders.filter((r) => r.enabled);
      if (enabled.length === 0) return;

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const isSunday = now.getDay() === 0;

      let firedMap: Record<string, string> = {};
      try {
        firedMap = JSON.parse(
          localStorage.getItem(REMINDER_FIRED_STORAGE_KEY) || '{}'
        ) as Record<string, string>;
      } catch {
        firedMap = {};
      }

      let updated = false;
      for (const rem of enabled) {
        if (rem.cadence === 'sundays' && !isSunday) continue;
        if (rem.time !== currentHHMM) continue;
        const stamp = `${dateStr} ${currentHHMM}`;
        if (firedMap[rem.id] === stamp) continue;

        firedMap[rem.id] = stamp;
        updated = true;
        playTimerChime();
        showToast(rem.title);
        void sendAppNotification({
          title: `${rem.title} — Maloxie`,
          body: rem.message,
          tag: `habit-${rem.id}`,
        });
      }

      if (updated) {
        try {
          localStorage.setItem(REMINDER_FIRED_STORAGE_KEY, JSON.stringify(firedMap));
        } catch {
          // Ignore storage error
        }
      }
    };

    checkReminders();
    const intervalId = setInterval(checkReminders, 15000);
    return () => clearInterval(intervalId);
  }, [habitReminders]);

  const timerPushSignature = useMemo(
    () =>
      timers
        .map((t) => `${t.id}:${t.running && t.endsAtMs ? t.endsAtMs : 'off'}`)
        .join('|'),
    [timers]
  );

  // Detect push backend & existing Web Push subscription on mount and sync schedule changes
  useEffect(() => {
    let active = true;
    void isPushBackendAvailable().then((available) => {
      if (!active) return;
      setPushBackendAvailable(available);
      if (available) {
        void getExistingPushSubscription().then((sub) => {
          if (active) setPushSubscribed(Boolean(sub));
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!pushSubscribed || !pushBackendAvailable) return;
    void syncServerWebPushSchedule({
      reminders: habitReminders,
      timers,
    });
  }, [pushSubscribed, pushBackendAvailable, habitReminders, timerPushSignature]);

  const handleRequestNotifications = async () => {
    if (pushBackendAvailable && isWebPushSupported()) {
      setPushBusy(true);
      try {
        const res = await subscribeToServerWebPush({
          reminders: habitReminders,
          timers,
        });
        setNotificationPermission(getNotificationPermission());
        if (res.ok) {
          setPushSubscribed(true);
          showToast('Background Web Push enabled — alerts work even when closed');
          return;
        }
        if (res.error) {
          showToast(res.error);
          return;
        }
      } finally {
        setPushBusy(false);
      }
    }

    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      showToast('Browser notifications enabled');
    } else if (perm === 'denied') {
      showToast('Notifications blocked — in-app alerts & Calendar (.ics) remain active');
    }
  };

  const handleDisablePush = async () => {
    setPushBusy(true);
    try {
      await unsubscribeFromServerWebPush();
      setPushSubscribed(false);
      showToast('Background Web Push paused (in-app alerts remain active)');
    } finally {
      setPushBusy(false);
    }
  };

  const handleSendTestNotification = async () => {
    playTimerChime();
    if (pushSubscribed && pushBackendAvailable) {
      const serverRes = await sendServerTestPush();
      if (serverRes.sent) {
        showToast('Server Web Push delivered');
        return;
      }
    }

    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setNotificationPermission(perm);
    }
    const sent = await sendAppNotification({
      title: 'Maloxie Alerts Ready',
      body: 'Kitchen prep timers and daily habit reminders will notify you right here.',
      tag: 'maloxie-test-alert',
    });
    showToast(
      sent
        ? 'Test notification sent'
        : 'In-app chime played (use Add to Calendar for lock-screen alerts)'
    );
  };

  const handleExportCalendar = () => {
    const weekTasks = generateSundayPrepTasks(activeWeekDates, daysMap, recipesMap);
    const count = downloadRemindersIcs(habitReminders, weekTasks);
    showToast(
      `Exported ${count} reminder${count > 1 ? 's' : ''} (.ics) — open to add to Apple or Google Calendar`
    );
  };

  const handleStartTimer = (label: string, minutes: number) => {
    const durationSeconds = Math.max(60, Math.round(minutes * 60));
    const now = Date.now();
    const timer: KitchenTimer = {
      id: `timer-${now}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      durationSeconds,
      remainingSeconds: durationSeconds,
      running: true,
      endsAtMs: now + durationSeconds * 1000,
      completedNotified: false,
    };
    setTimers((prev) => [timer, ...prev]);
    if (getNotificationPermission() === 'default') {
      void requestNotificationPermission().then((p) => setNotificationPermission(p));
    }
    showToast(`Started ${minutes}m timer: ${label}`);
  };

  const handleToggleTimer = (id: string) => {
    const now = Date.now();
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        if (t.running) {
          const rem = t.endsAtMs
            ? Math.max(0, Math.ceil((t.endsAtMs - now) / 1000))
            : t.remainingSeconds;
          return { ...t, running: false, endsAtMs: null, remainingSeconds: rem };
        }
        const resumeSeconds = t.remainingSeconds > 0 ? t.remainingSeconds : t.durationSeconds;
        return {
          ...t,
          running: true,
          remainingSeconds: resumeSeconds,
          endsAtMs: now + resumeSeconds * 1000,
          completedNotified: false,
        };
      })
    );
  };

  const handleResetTimer = (id: string) => {
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              running: false,
              endsAtMs: null,
              remainingSeconds: t.durationSeconds,
              completedNotified: false,
            }
          : t
      )
    );
  };

  const handleDeleteTimer = (id: string) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddTimerMinutes = (id: string, deltaMinutes: number) => {
    const deltaSecs = deltaMinutes * 60;
    const now = Date.now();
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextRem = Math.max(10, t.remainingSeconds + deltaSecs);
        return {
          ...t,
          durationSeconds: Math.max(t.durationSeconds, nextRem),
          remainingSeconds: nextRem,
          endsAtMs: t.running ? now + nextRem * 1000 : null,
          completedNotified: false,
        };
      })
    );
  };

  const handleToggleReminder = async (id: string) => {
    const target = habitReminders.find((r) => r.id === id);
    const enabling = Boolean(target && !target.enabled);
    const nextReminders = habitReminders.map((r) =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    setHabitReminders(nextReminders);

    if (enabling && !pushSubscribed && isWebPushSupported()) {
      const perm =
        getNotificationPermission() === 'default'
          ? await requestNotificationPermission()
          : getNotificationPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        const res = await subscribeToServerWebPush({
          reminders: nextReminders,
          timers,
        });
        if (res.ok) {
          setPushSubscribed(true);
        }
      }
    }
  };

  const handleUpdateReminderTime = (id: string, time: string) => {
    setHabitReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, time } : r))
    );
  };

  const activeRunningTimer = timers.find((t) => t.running);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountMenuOpen]);

  useEffect(() => {
    let unsubscribeSnapshot: (() => void) | undefined;
    let cancelled = false;
    let authSeq = 0;

    const unsubscribeAuth = onAuthStateChanged(auth, async (nextUser) => {
      const seq = ++authSeq;
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = undefined;
      }

      const prevUid = previousAuthUidRef.current;
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        previousAuthUidRef.current = null;
        cloudDocExistsRef.current = false;
        cloudInitialSyncDoneRef.current = false;
        setSyncStatus('idle');
        setAccountMenuOpen(false);
        setRememberedAccount(null);
        try {
          localStorage.removeItem(REMEMBERED_AUTH_KEY);
        } catch {
          // Ignore storage error
        }
        return;
      }

      const switchedAccount = Boolean(prevUid && prevUid !== nextUser.uid);
      previousAuthUidRef.current = nextUser.uid;

      const hint: RememberedAccountHint = {
        uid: nextUser.uid,
        email: nextUser.email,
        displayName: nextUser.displayName,
      };
      setRememberedAccount(hint);
      try {
        localStorage.setItem(REMEMBERED_AUTH_KEY, JSON.stringify(hint));
      } catch {
        // Ignore storage error
      }

      if (signInWatchdogRef.current) {
        clearTimeout(signInWatchdogRef.current);
        signInWatchdogRef.current = null;
      }
      if (signInReleaseRef.current) {
        clearTimeout(signInReleaseRef.current);
        signInReleaseRef.current = null;
      }
      signInCancelCountRef.current = 0;
      setAuthBusy(false);
      setSignInNeedsNewTab(false);
      setSignInIssueMessage(null);
      if (typeof window !== 'undefined') {
        const cleanUrl = new URL(window.location.href);
        if (cleanUrl.searchParams.has('signin')) {
          cleanUrl.searchParams.delete('signin');
          window.history.replaceState({}, '', cleanUrl.toString());
        }
      }

      cloudInitialSyncDoneRef.current = false;
      setSyncStatus('syncing');

      try {
        await upsertUserProfile(nextUser);
        if (cancelled || seq !== authSeq) return;

        const remoteState = await fetchCloudPlannerState(nextUser.uid);
        if (cancelled || seq !== authSeq) return;

        if (remoteState) {
          cloudDocExistsRef.current = true;
          suppressNextCloudPushRef.current = true;
          applyPersistedState(remoteState);
        } else {
          const initialPayload = switchedAccount
            ? createDefaultPersistedState()
            : latestPayloadRef.current;
          if (switchedAccount) {
            suppressNextCloudPushRef.current = true;
            applyPersistedState(initialPayload);
          }
          await saveCloudPlannerState(nextUser.uid, initialPayload, false);
          if (cancelled || seq !== authSeq) return;
          cloudDocExistsRef.current = true;
        }

        cloudInitialSyncDoneRef.current = true;
        setSyncStatus('synced');

        const nextSnapshotUnsub = subscribeToCloudPlannerState(
          nextUser.uid,
          (incomingState) => {
            if (cancelled || seq !== authSeq) return;
            suppressNextCloudPushRef.current = true;
            applyPersistedState(incomingState);
            setSyncStatus('synced');
          },
          () => {
            if (!cancelled && seq === authSeq) setSyncStatus('error');
          }
        );
        if (cancelled || seq !== authSeq) {
          nextSnapshotUnsub();
        } else {
          unsubscribeSnapshot = nextSnapshotUnsub;
        }
      } catch {
        if (!cancelled && seq === authSeq) {
          setSyncStatus('error');
          showToast('Cloud sync failed. Changes saved locally.');
        }
      }
    });

    return () => {
      cancelled = true;
      authSeq += 1;
      if (signInWatchdogRef.current) clearTimeout(signInWatchdogRef.current);
      if (signInReleaseRef.current) clearTimeout(signInReleaseRef.current);
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [applyPersistedState]);

  const clearSignInTimers = useCallback(() => {
    if (signInWatchdogRef.current) {
      clearTimeout(signInWatchdogRef.current);
      signInWatchdogRef.current = null;
    }
    if (signInReleaseRef.current) {
      clearTimeout(signInReleaseRef.current);
      signInReleaseRef.current = null;
    }
  }, []);

  const handleCancelSignIn = useCallback(() => {
    signInAttemptRef.current += 1;
    clearSignInTimers();
    setAuthBusy(false);
    setSignInNeedsNewTab(true);
    setSignInIssueMessage(
      'Sign-in cancelled. Tap Try again, open Maloxie in a new tab, or continue with Demo mode.'
    );
    showToast('Sign-in cancelled');
  }, [clearSignInTimers]);

  // Recover quickly when Safari/iPad closes or abandons an OAuth popup without rejecting the Promise
  useEffect(() => {
    if (!authBusy || user) return;
    let recoveryTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleRecovery = () => {
      if (document.hidden) return;
      if (recoveryTimer) clearTimeout(recoveryTimer);
      recoveryTimer = setTimeout(() => {
        setAuthBusy((stillBusy) => {
          if (!stillBusy) return false;
          signInAttemptRef.current += 1;
          clearSignInTimers();
          setSignInNeedsNewTab(true);
          setSignInIssueMessage(
            'Sign-in did not finish after returning from the popup. Tap Try again or open Maloxie in a new tab.'
          );
          return false;
        });
      }, 2500);
    };
    const onVisibility = () => {
      if (!document.hidden) scheduleRecovery();
    };
    window.addEventListener('focus', scheduleRecovery);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (recoveryTimer) clearTimeout(recoveryTimer);
      window.removeEventListener('focus', scheduleRecovery);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authBusy, user, clearSignInTimers]);

  const handleGoogleSignIn = async () => {
    if (authBusy) return;
    clearSignInTimers();
    const attemptId = ++signInAttemptRef.current;
    setAuthBusy(true);

    signInWatchdogRef.current = setTimeout(() => {
      if (signInAttemptRef.current !== attemptId) return;
      setSignInNeedsNewTab(true);
      setSignInIssueMessage(
        'Still waiting on Google sign-in? If the popup is stuck or blocked, cancel below or open Maloxie in a new tab.'
      );
    }, 5500);

    signInReleaseRef.current = setTimeout(() => {
      if (signInAttemptRef.current !== attemptId) return;
      setAuthBusy(false);
    }, 15000);

    try {
      const cred = await signInWithGoogle();
      if (signInAttemptRef.current !== attemptId) return;
      clearSignInTimers();
      setSignInNeedsNewTab(false);
      setSignInIssueMessage(null);
      const firstName = cred.user.displayName?.split(' ')[0] || 'account';
      showToast(`Signed in to ${firstName}'s cloud sync`);
    } catch (error) {
      if (signInAttemptRef.current !== attemptId) return;
      clearSignInTimers();
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        setSignInNeedsNewTab(true);
        setSignInIssueMessage(
          'Your browser blocked the sign-in popup. Open Maloxie in a new tab to sign in with Google.'
        );
        showToast('Popup blocked — open in a new tab to sign in');
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        signInCancelCountRef.current += 1;
        if (isEmbedded || signInCancelCountRef.current >= 1) {
          setSignInNeedsNewTab(true);
          setSignInIssueMessage(
            'Sign-in did not finish or bounced back. Open Maloxie in a new tab to avoid sign-in loops.'
          );
        }
        showToast('Sign-in cancelled');
      } else if (code === 'auth/unauthorized-domain') {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setSignInNeedsNewTab(true);
        setSignInIssueMessage(
          `Firebase rejected sign-in because "${host}" is not in Authorized domains for the active Firebase project.`
        );
        showToast(`Domain not authorized in Firebase (${host})`);
      } else if (code === 'auth/operation-not-allowed') {
        setSignInNeedsNewTab(true);
        setSignInIssueMessage(
          'Google Sign-In is not enabled in Firebase Console (Authentication → Sign-in method).'
        );
        showToast('Google Sign-In is not enabled in Firebase');
      } else {
        setSignInNeedsNewTab(true);
        setSignInIssueMessage(
          code
            ? `Google sign-in failed (${code}). Open Maloxie in a new tab or verify your Firebase Auth configuration.`
            : 'Google sign-in could not complete here. Open Maloxie in a new tab to sign in.'
        );
        showToast(code ? `Sign-in failed (${code})` : 'Could not complete Google sign-in');
      }
    } finally {
      if (signInAttemptRef.current === attemptId) {
        clearSignInTimers();
        setAuthBusy(false);
      }
    }
  };

  const handleSwitchAccount = async () => {
    if (authBusy) return;
    const previousUid = user?.uid || null;
    clearSignInTimers();
    const attemptId = ++signInAttemptRef.current;
    setAuthBusy(true);
    setAccountMenuOpen(false);

    signInWatchdogRef.current = setTimeout(() => {
      if (signInAttemptRef.current !== attemptId) return;
      setSignInNeedsNewTab(true);
      setSignInIssueMessage(
        'Account switcher is waiting for Google. If the popup is stuck or blocked, open Maloxie in a new tab to switch accounts.'
      );
    }, 5500);

    signInReleaseRef.current = setTimeout(() => {
      if (signInAttemptRef.current !== attemptId) return;
      setAuthBusy(false);
    }, 15000);

    try {
      const cred = await switchGoogleAccount();
      if (signInAttemptRef.current !== attemptId) return;
      clearSignInTimers();
      setSignInNeedsNewTab(false);
      setSignInIssueMessage(null);
      const firstName = cred.user.displayName?.split(' ')[0] || cred.user.email || 'account';
      if (previousUid && cred.user.uid === previousUid) {
        showToast(`Still signed in as ${firstName}`);
      } else {
        showToast(`Switched to ${firstName}'s account`);
      }
    } catch (error) {
      if (signInAttemptRef.current !== attemptId) return;
      clearSignInTimers();
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        setSignInNeedsNewTab(true);
        setSignInIssueMessage(
          'Your browser blocked the account picker popup. Open Maloxie in a new tab to switch accounts.'
        );
        showToast('Popup blocked — open in a new tab to switch');
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        showToast('Account switch cancelled — kept current session');
      } else if (code === 'auth/unauthorized-domain') {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setSignInNeedsNewTab(true);
        setSignInIssueMessage(
          `Firebase rejected sign-in because "${host}" is not in Authorized domains for the active Firebase project.`
        );
        showToast(`Domain not authorized in Firebase (${host})`);
      } else {
        showToast(code ? `Could not switch account (${code})` : 'Could not switch account');
      }
    } finally {
      if (signInAttemptRef.current === attemptId) {
        clearSignInTimers();
        setAuthBusy(false);
      }
    }
  };

  const handleSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAccountMenuOpen(false);
    try {
      await signOutUser();
      setRememberedAccount(null);
      try {
        localStorage.removeItem(REMEMBERED_AUTH_KEY);
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
      applyPersistedState(createDefaultPersistedState());
      showToast('Signed out — local cache cleared');
    } catch {
      showToast('Could not sign out');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleManualRetrySync = async () => {
    if (!user) return;
    setSyncStatus('syncing');
    try {
      await saveCloudPlannerState(user.uid, latestPayloadRef.current, cloudDocExistsRef.current);
      cloudDocExistsRef.current = true;
      cloudInitialSyncDoneRef.current = true;
      setSyncStatus('synced');
      showToast('Synced to cloud');
    } catch {
      setSyncStatus('error');
      showToast('Cloud sync failed. Check connection.');
    }
  };

  useEffect(() => {
    const persistLocal = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentPayload));
      } catch {
        // Ignore storage quota errors
      }
    };

    const localTimer = window.setTimeout(persistLocal, 350);
    window.addEventListener('beforeunload', persistLocal);

    let cloudTimer: number | undefined;
    if (user && authReady && cloudInitialSyncDoneRef.current) {
      if (suppressNextCloudPushRef.current) {
        suppressNextCloudPushRef.current = false;
      } else {
        setSyncStatus('syncing');
        cloudTimer = window.setTimeout(async () => {
          try {
            await saveCloudPlannerState(
              user.uid,
              currentPayload,
              cloudDocExistsRef.current
            );
            cloudDocExistsRef.current = true;
            setSyncStatus('synced');
          } catch {
            setSyncStatus('error');
          }
        }, 650);
      }
    }

    return () => {
      window.clearTimeout(localTimer);
      if (cloudTimer !== undefined) window.clearTimeout(cloudTimer);
      window.removeEventListener('beforeunload', persistLocal);
    };
  }, [currentPayload, user, authReady]);

  const recipes = useMemo(
    () => [...customRecipes, ...INITIAL_RECIPES],
    [customRecipes]
  );

  const recipesMap = useMemo(() => {
    const map: Record<string, Recipe> = {};
    for (const r of recipes) map[r.id] = r;
    return map;
  }, [recipes]);

  const allTemplates = useMemo(
    () => [...customTemplates, ...MEAL_TEMPLATES],
    [customTemplates]
  );

  const favoriteIds = useMemo(() => new Set(favoriteIdsArr), [favoriteIdsArr]);
  const checkedKeys = useMemo(() => new Set(checkedKeysArr), [checkedKeysArr]);
  const alreadyHaveKeys = useMemo(
    () => new Set(alreadyHaveKeysArr),
    [alreadyHaveKeysArr]
  );
  const clearedKeys = useMemo(() => new Set(clearedKeysArr), [clearedKeysArr]);
  const completedPrepTaskIds = useMemo(
    () => new Set(completedPrepIdsArr),
    [completedPrepIdsArr]
  );

  const weeksDates = useMemo(() => {
    return Array.from({ length: planningHorizonWeeks }, (_, idx) =>
      getWeekDates(startMonday, idx)
    );
  }, [startMonday, planningHorizonWeeks]);

  useEffect(() => {
    if (activeWeekIndex >= weeksDates.length) {
      setActiveWeekIndex(Math.max(0, weeksDates.length - 1));
    }
  }, [weeksDates.length, activeWeekIndex]);

  const activeWeekDates = weeksDates[activeWeekIndex] || weeksDates[0] || [];

  const activeWeekSummary = useMemo(() => {
    let plannedMeals = 0;
    let totalCals = 0;
    let activeDays = 0;
    for (const date of activeWeekDates) {
      const day = daysMap[date];
      if (!day) continue;
      const count =
        day.slots.breakfast.length +
        day.slots.lunch.length +
        day.slots.dinner.length +
        day.slots.snacks.length;
      plannedMeals += count;
      const macros = computeDayMacros(day, recipesMap);
      if (macros.calories > 0) {
        totalCals += macros.calories;
        activeDays += 1;
      }
    }
    const grocery = generateGroceryList(
      activeWeekDates,
      daysMap,
      recipesMap,
      householdMultiplier,
      manualItems,
      pricing
    ).filter((i) => !clearedKeys.has(i.key) && !alreadyHaveKeys.has(i.key));

    const estCost = grocery.reduce((s, i) => s + i.estimatedPrice, 0);
    const uncheckedCount = grocery.filter((i) => !checkedKeys.has(i.key)).length;

    return {
      plannedMeals,
      avgDailyCalories: activeDays > 0 ? Math.round(totalCals / activeDays) : 0,
      estCost,
      uncheckedCount,
    };
  }, [
    activeWeekDates,
    daysMap,
    recipesMap,
    householdMultiplier,
    manualItems,
    pricing,
    clearedKeys,
    alreadyHaveKeys,
    checkedKeys,
  ]);

  /* ---------------------------- Mutation Handlers --------------------------- */

  const ensureDay = (map: Record<string, DayPlan>, date: string): DayPlan => {
    return (
      map[date] || {
        date,
        slots: { breakfast: [], lunch: [], dinner: [], snacks: [] },
        note: '',
      }
    );
  };

  const handleAssignMeal = (
    date: string,
    slot: MealSlotType,
    recipeId: string,
    servings: number,
    isLeftover = false,
    leftoverFromDate?: string
  ) => {
    setDaysMap((prev) => {
      const day = ensureDay(prev, date);
      const entry = {
        instanceId: `${date}-${slot}-${Math.random().toString(36).slice(2, 9)}`,
        recipeId,
        servings,
        isLeftover,
        leftoverFromDate,
      };
      return {
        ...prev,
        [date]: {
          ...day,
          slots: {
            ...day.slots,
            [slot]: [...day.slots[slot], entry],
          },
        },
      };
    });
    if (isLeftover) {
      showToast('Leftover scheduled for next day');
    }
  };

  const handleMoveMeal = (
    fromDate: string,
    fromSlot: MealSlotType,
    instanceId: string,
    toDate: string,
    toSlot: MealSlotType
  ) => {
    setDaysMap((prev) => {
      const sourceDay = ensureDay(prev, fromDate);
      const entry = sourceDay.slots[fromSlot].find((e) => e.instanceId === instanceId);
      if (!entry) return prev;

      const updatedFromDay: DayPlan = {
        ...sourceDay,
        slots: {
          ...sourceDay.slots,
          [fromSlot]: sourceDay.slots[fromSlot].filter((e) => e.instanceId !== instanceId),
        },
      };

      const nextMap = { ...prev, [fromDate]: updatedFromDay };
      const targetDay = ensureDay(nextMap, toDate);
      const updatedToDay: DayPlan = {
        ...targetDay,
        slots: {
          ...targetDay.slots,
          [toSlot]: [...targetDay.slots[toSlot], entry],
        },
      };

      return { ...nextMap, [toDate]: updatedToDay };
    });
  };

  const handleRemoveMeal = (date: string, slot: MealSlotType, instanceId: string) => {
    setDaysMap((prev) => {
      const day = ensureDay(prev, date);
      return {
        ...prev,
        [date]: {
          ...day,
          slots: {
            ...day.slots,
            [slot]: day.slots[slot].filter((e) => e.instanceId !== instanceId),
          },
        },
      };
    });
  };

  const handleUpdateServings = (
    date: string,
    slot: MealSlotType,
    instanceId: string,
    delta: number
  ) => {
    setDaysMap((prev) => {
      const day = ensureDay(prev, date);
      return {
        ...prev,
        [date]: {
          ...day,
          slots: {
            ...day.slots,
            [slot]: day.slots[slot].map((e) =>
              e.instanceId === instanceId
                ? {
                    ...e,
                    servings: Math.max(
                      0.5,
                      Math.min(12, Math.round((e.servings + delta) * 4) / 4)
                    ),
                  }
                : e
            ),
          },
        },
      };
    });
  };

  const handleToggleLeftover = (date: string, slot: MealSlotType, instanceId: string) => {
    setDaysMap((prev) => {
      const day = ensureDay(prev, date);
      return {
        ...prev,
        [date]: {
          ...day,
          slots: {
            ...day.slots,
            [slot]: day.slots[slot].map((e) =>
              e.instanceId === instanceId ? { ...e, isLeftover: !e.isLeftover } : e
            ),
          },
        },
      };
    });
  };

  const handleUpdateNote = (date: string, note: string) => {
    setDaysMap((prev) => {
      const day = ensureDay(prev, date);
      return {
        ...prev,
        [date]: { ...day, note },
      };
    });
  };

  const handleApplyTemplate = (template: MealTemplate, scope: 'current' | 'all') => {
    setDaysMap((prev) => {
      let next = { ...prev };
      const targetWeeks = scope === 'current' ? [activeWeekDates] : weeksDates;
      for (const week of targetWeeks) {
        next = instantiateTemplateForWeek(template, week, next);
      }
      return next;
    });
    showToast(`Applied "${template.name}" template`);
  };

  const handleApplyCalculatedPlan = (nextTargets: NutritionTargets) => {
    setTargets(nextTargets);
    const generated = buildTargetMatchedTemplate(nextTargets, recipes);
    setDaysMap((prev) => instantiateTemplateForWeek(generated, activeWeekDates, prev));
    setActiveTab('calendar');
    showToast(
      `Applied ${nextTargets.calories.toLocaleString()} kcal target & built matching week plan`
    );
  };

  const handleSaveCurrentAsTemplate = (name: string) => {
    const days = activeWeekDates.map((date) => {
      const day = daysMap[date];
      const slots: MealTemplate['days'][number]['slots'] = {};
      if (day) {
        (['breakfast', 'lunch', 'dinner', 'snacks'] as MealSlotType[]).forEach((s) => {
          if (day.slots[s].length > 0) {
            slots[s] = day.slots[s].map((e) => ({
              recipeId: e.recipeId,
              servings: e.servings,
              isLeftover: e.isLeftover,
            }));
          }
        });
      }
      return { note: day?.note, slots };
    });

    const newTmpl: MealTemplate = {
      id: `custom-tmpl-${Date.now()}`,
      name,
      tagline: 'Custom saved weekly plan',
      focusTag: 'Batch Friendly',
      estimatedWeeklyCost: Math.round(
        convertLocalToBaseUsd(activeWeekSummary.estCost, pricing)
      ),
      avgDailyCalories: activeWeekSummary.avgDailyCalories,
      avgDailyProtein: targets.protein,
      days,
    };
    setCustomTemplates((prev) => [newTmpl, ...prev]);
    showToast(`Saved "${name}" to templates`);
  };

  const handleClearWeek = (weekDates: string[]) => {
    setDaysMap((prev) => {
      const next = { ...prev };
      for (const date of weekDates) {
        next[date] = {
          date,
          slots: { breakfast: [], lunch: [], dinner: [], snacks: [] },
          note: '',
        };
      }
      return next;
    });
    showToast('Week cleared');
  };

  const handleToggleFavorite = (recipeId: string) => {
    setFavoriteIdsArr((prev) =>
      prev.includes(recipeId) ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
    );
  };

  const handleSaveCustomRecipe = (recipe: Recipe) => {
    setCustomRecipes((prev) => [recipe, ...prev]);
    showToast(`Added "${recipe.title}" to library`);
  };

  const handleToggleGroceryChecked = (key: string) => {
    setCheckedKeysArr((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleToggleAlreadyHave = (key: string) => {
    setAlreadyHaveKeysArr((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleClearCompletedGroceries = () => {
    setClearedKeysArr((prev) => Array.from(new Set([...prev, ...checkedKeysArr])));
    setCheckedKeysArr([]);
    showToast('Cleared completed grocery items');
  };

  const handleRestoreAllCleared = () => {
    setClearedKeysArr([]);
    showToast('Restored cleared items');
  };

  const handleTogglePrepTask = (id: string) => {
    setCompletedPrepIdsArr((prev) =>
      prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]
    );
  };

  const handleAssignBatchWithLeftover = (
    cookDate: string,
    slot: MealSlotType,
    recipeId: string,
    leftoverDate: string
  ) => {
    handleAssignMeal(cookDate, slot, recipeId, 1, false);
    handleAssignMeal(leftoverDate, 'lunch', recipeId, 1, true, cookDate);
    showToast('Scheduled batch cook + next-day leftover');
  };

  const handleChangeCurrency = (nextCode: string) => {
    if (nextCode === currencyCode) return;
    const prevCurr = getCurrencyOption(currencyCode);
    const nextCurr = getCurrencyOption(nextCode);
    const prevFactor = regionalPriceFactor || 1;
    const fxRatio = nextCurr.exchangeRate / Math.max(0.0001, prevCurr.exchangeRate);
    const regionalRatio =
      (nextCurr.exchangeRate * nextCurr.defaultRegionalFactor) /
      Math.max(0.0001, prevCurr.exchangeRate * prevFactor);

    setTargets((prev) => ({
      ...prev,
      weeklyBudget: Math.max(
        nextCurr.budgetStep,
        Math.round((prev.weeklyBudget * regionalRatio) / nextCurr.budgetStep) *
          nextCurr.budgetStep
      ),
    }));

    setPriceOverrides((prev) => {
      const converted: Record<string, number> = {};
      for (const [k, unitPrice] of Object.entries(prev)) {
        converted[k] = roundForCurrencyInput(unitPrice * fxRatio, nextCurr.code);
      }
      return converted;
    });

    setManualItems((prev) =>
      prev.map((item) => ({
        ...item,
        estimatedPrice: roundForCurrencyInput(item.estimatedPrice * fxRatio, nextCurr.code),
      }))
    );

    setCurrencyCode(nextCurr.code);
    setRegionalPriceFactor(nextCurr.defaultRegionalFactor);
    showToast(`Switched prices to ${nextCurr.code} (${nextCurr.regionLabel})`);
  };

  const handleChangeRegionalFactor = (factor: number) => {
    const clamped = Math.max(0.25, Math.min(2.5, Math.round(factor * 20) / 20));
    setRegionalPriceFactor(clamped);
  };

  const handleSetPriceOverride = (
    itemKey: string,
    quantity: number,
    totalLocalPrice: number
  ) => {
    const safeQty = Math.max(0.01, quantity);
    const safeTotal = Math.max(0, totalLocalPrice);
    const perUnitLocal = safeTotal / safeQty;
    setPriceOverrides((prev) => ({
      ...prev,
      [itemKey]: perUnitLocal,
    }));
    showToast('Updated local food price');
  };

  const handleClearPriceOverride = (itemKey: string) => {
    setPriceOverrides((prev) => {
      const next = { ...prev };
      delete next[itemKey];
      return next;
    });
    showToast('Reset food price to regional default');
  };

  const handleResetAllPrices = () => {
    setPriceOverrides({});
    showToast('Reset all custom food prices');
  };

  const handleUpdateManualItemPrice = (manualId: string, newPrice: number) => {
    setManualItems((prev) =>
      prev.map((item) =>
        item.id === manualId
          ? {
              ...item,
              estimatedPrice: roundForCurrencyInput(Math.max(0, newPrice), currencyCode),
            }
          : item
      )
    );
    showToast('Updated item price');
  };

  const handleApplyAiAction = useCallback(
    (action: MaloxieAction) => {
      if (action.type === 'apply_week_plan') {
        setDaysMap((prev) => {
          const next = { ...prev };
          if (action.scope === 'current') {
            Object.assign(next, action.weekDaysMap);
          } else {
            const sourceEntries = Object.values(action.weekDaysMap);
            weeksDates.forEach((week) => {
              week.forEach((date, idx) => {
                const templateDay = sourceEntries[idx % sourceEntries.length];
                if (!templateDay) return;
                const prevDate = idx > 0 ? week[idx - 1] : undefined;
                next[date] = {
                  date,
                  note: templateDay.note,
                  slots: {
                    breakfast: templateDay.slots.breakfast.map((e) => ({
                      ...e,
                      instanceId: `${date}-breakfast-${Math.random().toString(36).slice(2, 9)}`,
                      leftoverFromDate: e.isLeftover && prevDate ? prevDate : undefined,
                    })),
                    lunch: templateDay.slots.lunch.map((e) => ({
                      ...e,
                      instanceId: `${date}-lunch-${Math.random().toString(36).slice(2, 9)}`,
                      leftoverFromDate: e.isLeftover && prevDate ? prevDate : undefined,
                    })),
                    dinner: templateDay.slots.dinner.map((e) => ({
                      ...e,
                      instanceId: `${date}-dinner-${Math.random().toString(36).slice(2, 9)}`,
                      leftoverFromDate: e.isLeftover && prevDate ? prevDate : undefined,
                    })),
                    snacks: templateDay.slots.snacks.map((e) => ({
                      ...e,
                      instanceId: `${date}-snacks-${Math.random().toString(36).slice(2, 9)}`,
                      leftoverFromDate: e.isLeftover && prevDate ? prevDate : undefined,
                    })),
                  },
                };
              });
            });
          }
          return next;
        });
        if (action.recommendedTargets) {
          setTargets((prev) => ({
            ...prev,
            ...action.recommendedTargets,
          }));
        }
        showToast(
          action.scope === 'all'
            ? `Applied Maloxie AI plan to all ${weeksDates.length} weeks`
            : `Applied Maloxie AI plan to Week ${activeWeekIndex + 1}`
        );
      } else if (action.type === 'fill_empty_slots') {
        setDaysMap((prev) => ({
          ...prev,
          ...action.patchDaysMap,
        }));
        showToast(
          `Added ${action.addedCount} meal${action.addedCount === 1 ? '' : 's'} to Week ${activeWeekIndex + 1}`
        );
      } else if (action.type === 'apply_targets') {
        setTargets(action.targets);
        showToast('Updated nutrition & budget targets');
      }
    },
    [activeWeekIndex, weeksDates]
  );

  const navigateAndScroll = (tab: ActiveTab) => {
    setActiveTab(tab);
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const allPlannedDatesFlat = useMemo(() => weeksDates.flat(), [weeksDates]);

  return (
    <div ref={pageRef} data-theme="light" className="relative min-h-screen flex flex-col text-[#2E2D24]">
      {/* Global Full-Viewport MoltenMetal Background Visible Across Entire Site */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#6A6754] transform-gpu">
        <MoltenMetal
          colors={MOLTEN_COLORS}
          coreColor="#F4F0ED"
          speed={0.35}
          scale={7.6}
          detail={3}
          glow={2.0}
          thickness={1.31}
          haze={0.75}
          mouseInteraction
          flareOnClick
          lightMode
          swirl={1.25}
          turbulence={0.2}
          brightness={0.85}
          colorMode="molten"
          rotation={0}
          offsetX={0}
          offsetY={0}
          grain={0.015}
          opacity={1}
          drift={0.3}
          intro
          mouseStrength={0.5}
          paused={Boolean(
            authBusy ||
              hasEnteredWorkspace ||
              detailRecipe ||
              assignModalTarget ||
              customMealOpen ||
              templatesModalOpen ||
              (typeof window !== 'undefined' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches)
          )}
          dpr={1}
          style={{ width: '100%', height: '100%' }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#191813]/82 via-[#29271F]/64 to-[#1B1A15]/78"
        />
      </div>

      <SoapBubbleMaterial
        paused
        seeThrough={0}
        maxDpr={1}
        iridescence={0.42}
        soapPalette="custom"
        soapPaletteRed="#B86B4B"
        soapPaletteGold="#D69E85"
        soapPaletteGreen="#908B6F"
        soapPaletteCyan="#A8A186"
        soapPaletteBlue="#7C7861"
        soapPaletteViolet="#6A6754"
        soapColor="#908B6F"
        soapShadeColor="#6A6754"
        soapHighlightColor="#FAF8F6"
        oilCoverage={0.73}
        oilEdgeFade={2.33}
        clearCenter={0.57}
        windowLength={1.3}
        windowMargin={0.85}
        windowBend={0.75}
        windowSize={0.75}
        windowWidth={0.8}
        windowGradient={0.96}
        windowHead={0.7}
        windowTail={0.6}
        glintSize={1.65}
        glintIntensity={0}
        glintDistance={-0.45}
        glintHeight={0.65}
        windowIntensity={0.85}
        windowTwin={false}
        bottomShadeColor="#D9D0CB"
      >
      {!hasEnteredWorkspace ? (
        !authReady && rememberedAccount ? (
          <div
            data-theme="dark"
            className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-[#FAF8F6]"
          >
            <div className="rounded-3xl bg-[#2E2D24]/88 backdrop-blur-md border border-[#D9D0CB]/25 px-7 py-6 max-w-sm w-full text-center space-y-3 shadow-2xl">
              <div className="mx-auto w-fit flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.06em] uppercase text-[#FAF8F6]">
                <MaloxieMark className="h-8 w-auto" />
                <span>Maloxie</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm font-medium text-[#E4A88E]">
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                <span>
                  {t.intro.welcomeBack}
                  {rememberedAccount.displayName
                    ? `, ${rememberedAccount.displayName.split(' ')[0]}`
                    : ''}
                </span>
              </div>
              <p className="text-xs text-[#D9D0CB]/80 truncate">
                {t.intro.restoringAccount} {rememberedAccount.email || t.intro.yourSignedInAccount}...
              </p>
            </div>
          </div>
        ) : (
        <div className="relative z-10 flex-1 flex flex-col">
          <IntroAuthGate
            logoSrc={MALOXIE_LOGO}
            authBusy={authBusy}
            authReady={authReady}
            newTabSignInUrl={newTabSignInUrl}
            isEmbedded={isEmbedded}
            isStandaloneSignInTab={isStandaloneSignInTab}
            signInNeedsNewTab={signInNeedsNewTab}
            signInIssueMessage={signInIssueMessage}
            onGoogleSignIn={handleGoogleSignIn}
            onCancelSignIn={handleCancelSignIn}
            onUseDemo={() => {
              setIsDemoMode(true);
              showToast('Demo Mode active — plans saved locally in browser');
            }}
          />
        </div>
        )
      ) : (
      <div className="relative z-10 flex flex-col flex-1 min-w-0 overflow-x-clip">
      {/* Top Navigation Bar */}
      <header data-theme="dark" className="h-16 bg-[#3B392D] border-b border-[#D9D0CB]/25 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6 sticky top-0 z-40 shadow-[0_6px_20px_rgba(20,19,15,0.28)]">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 sm:gap-3 font-display text-lg sm:text-xl font-bold tracking-tight text-[#FAF8F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9D0CB]/70 rounded"
        >
          <MaloxieMark className="h-7 sm:h-9 w-auto" />
          <span>Maloxie</span>
        </a>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#E5DFDA]">
          {tabMeta.map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => navigateAndScroll(tItem.id)}
              className={`hover:text-[#FAF8F6] transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tItem.id ? 'text-[#FAF8F6] underline underline-offset-8 decoration-[#B86B4B]' : ''
              }`}
            >
              {tItem.navLabel}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <LanguageSwitcher compact />
          {user ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                aria-label="Account and sync settings"
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#2E2D24]/85 hover:bg-[#2E2D24] border border-[#D9D0CB]/30 text-xs text-[#FAF8F6] transition-colors cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover border border-[#D9D0CB]/40 shrink-0"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-[#908B6F] text-[#FAF8F6] text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {(user.displayName || user.email || 'M').slice(0, 1).toUpperCase()}
                  </span>
                )}

                <div className="hidden sm:flex flex-col items-start leading-none">
                  <span className="font-medium text-[#FAF8F6] max-w-[110px] truncate">
                    {user.displayName?.split(' ')[0] || t.nav.account}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[#D9D0CB]">
                    {syncStatus === 'error' ? (
                      <>
                        <CloudOff className="w-2.5 h-2.5 text-[#E4A88E]" />
                        <span className="text-[#E4A88E]">{t.nav.syncIssue}</span>
                      </>
                    ) : syncStatus === 'syncing' ? (
                      <>
                        <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                        <span>{t.nav.syncing}</span>
                      </>
                    ) : (
                      <>
                        <Cloud className="w-2.5 h-2.5 text-[#908B6F]" />
                        <span>{t.nav.synced}</span>
                      </>
                    )}
                  </span>
                </div>

                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#D9D0CB] transition-transform duration-200 ${
                    accountMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="Signed-in account menu"
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#2E2D24]/95 backdrop-blur-md border border-[#D9D0CB]/25 shadow-2xl p-2.5 space-y-2 z-50 text-[#FAF8F6]"
                >
                  <div className="rounded-xl bg-[#3B392D]/85 border border-[#D9D0CB]/15 px-3 py-2.5 space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'Account avatar'}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover border border-[#D9D0CB]/40 shrink-0"
                        />
                      ) : (
                        <span className="w-8 h-8 rounded-full bg-[#908B6F] text-[#FAF8F6] text-xs font-semibold flex items-center justify-center shrink-0">
                          {(user.displayName || user.email || 'M').slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#FAF8F6] truncate">
                          {user.displayName || t.nav.account}
                        </div>
                        <div className="text-[11px] text-[#D9D0CB]/85 truncate">
                          {user.email || t.nav.signedIn}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#D9D0CB]/15 text-[10px]">
                      <span className="inline-flex items-center gap-1 text-[#908B6F] font-medium">
                        <ShieldCheck className="w-3 h-3 shrink-0" />
                        <span>{t.nav.staysSignedIn}</span>
                      </span>
                      {syncStatus === 'error' ? (
                        <button
                          type="button"
                          onClick={handleManualRetrySync}
                          className="inline-flex items-center gap-1 text-[#E4A88E] hover:underline font-medium"
                        >
                          <CloudOff className="w-3 h-3" />
                          <span>{t.nav.retrySync}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#D9D0CB]/80">
                          <Cloud className="w-3 h-3 text-[#908B6F]" />
                          <span>{syncStatus === 'syncing' ? t.nav.syncing : t.nav.cloudSynced}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSwitchAccount}
                      disabled={authBusy}
                      className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-full bg-[#B86B4B] hover:bg-[#a65c3e] text-xs font-semibold text-[#FAF8F6] transition-colors disabled:opacity-55 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                      <span>{authBusy ? t.nav.switching : t.nav.switchAccount}</span>
                    </button>

                    <a
                      role="menuitem"
                      href={SUPPORT_MAILTO}
                      onClick={() => setAccountMenuOpen(false)}
                      className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-full bg-[#3B392D] hover:bg-[#494637] border border-[#D9D0CB]/25 text-xs font-medium text-[#E4A88E] hover:text-[#FAF8F6] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{t.intro.contactLabel}: {SUPPORT_EMAIL}</span>
                    </a>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={async () => {
                        await handleSignOut();
                        setIsDemoMode(false);
                      }}
                      disabled={authBusy}
                      className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-full bg-[#3B392D] hover:bg-[#494637] border border-[#D9D0CB]/25 text-xs font-medium text-[#E5DFDA] hover:text-[#FAF8F6] transition-colors disabled:opacity-55 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.nav.signOut}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsDemoMode(false)}
                title={t.nav.demoIntro}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2E2D24]/75 border border-[#E4A88E]/35 text-[11px] font-medium text-[#E4A88E] hover:bg-[#2E2D24] transition-colors whitespace-nowrap"
              >
                <span>{t.nav.demoIntro}</span>
              </button>
              <BubbleButton
                variant="dark"
                size="sm"
                onClick={handleGoogleSignIn}
                disabled={authBusy || !authReady}
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>{authBusy ? '...' : t.nav.signIn}</span>
              </BubbleButton>
              {authBusy && (
                <button
                  type="button"
                  onClick={handleCancelSignIn}
                  aria-label="Cancel Google Sign-In"
                  className="px-2 py-1 rounded-full bg-[#2E2D24] border border-[#E4A88E]/45 text-[11px] font-medium text-[#FAF8F6] hover:bg-[#3B392D]"
                >
                  {t.intro.cancel}
                </button>
              )}
            </div>
          )}

          <PWAInstallButton />

          <BubbleButton
            variant="primary"
            size="sm"
            onClick={() => {
              setCustomMealMode('manual');
              setCustomMealOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.nav.quickAddMeal}</span>
            <span className="sm:hidden">{t.nav.addMealShort}</span>
          </BubbleButton>
        </div>
      </header>

      {!user && signInNeedsNewTab && (
        <div className="px-4 sm:px-6 pt-3 max-w-[1440px] mx-auto w-full">
          <div className="rounded-xl bg-[#2E2D24]/95 border border-[#E4A88E]/50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#FAF8F6] shadow-md">
            <span>
              {signInIssueMessage || t.intro.stuckDefaultMessage}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={newTabSignInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#B86B4B] hover:bg-[#a65c3e] text-[#FAF8F6] font-semibold transition-colors"
              >
                <ExternalLink className="w-3 h-3 shrink-0" />
                <span>{t.intro.openNewTabSignIn}</span>
              </a>
              <button
                type="button"
                aria-label={t.nav.dismiss}
                onClick={() => setSignInNeedsNewTab(false)}
                className="p-1 rounded-full text-[#D9D0CB] hover:text-[#FAF8F6] hover:bg-[#FAF8F6]/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Weekly Snapshot Overview */}
      <section
        id="top"
        ref={heroRef}
        className="pt-6 pb-4 px-4 sm:px-6 max-w-[1440px] mx-auto w-full"
      >
        <div className="rounded-2xl bg-[#FAF8F6]/88 maloxie-peach-block px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#2E2D24]">
              {t.hero.titlePrefix}{' '}
              <span className="text-[#9E5236]">{t.hero.titleAccent}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#6A6754]">
              {t.hero.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-6 shrink-0">
            <button
              type="button"
              onClick={() => navigateAndScroll('calendar')}
              className="text-center rounded-xl px-2 py-1 hover:bg-[#D9D0CB]/30 transition-colors"
            >
              <div className="font-mono text-base sm:text-lg font-semibold tabular-nums text-[#2E2D24]">
                {activeWeekSummary.plannedMeals}
              </div>
              <div className="text-[11px] text-[#6A6754]">{t.hero.mealsPlanned}</div>
            </button>
            <button
              type="button"
              onClick={() => navigateAndScroll('nutrition')}
              className="text-center border-x border-[#D9D0CB] px-3 py-1 hover:bg-[#D9D0CB]/30 transition-colors"
            >
              <div className="font-mono text-base sm:text-lg font-semibold tabular-nums text-[#2E2D24]">
                {activeWeekSummary.avgDailyCalories.toLocaleString(intlLocale)}
              </div>
              <div className="text-[11px] text-[#6A6754]">{t.hero.avgKcalDay}</div>
            </button>
            <button
              type="button"
              onClick={() => navigateAndScroll('grocery')}
              className="text-center rounded-xl px-2 py-1 hover:bg-[#D9D0CB]/30 transition-colors"
            >
              <div className="font-mono text-base sm:text-lg font-semibold tabular-nums text-[#14532D]">
                {formatCurrency(activeWeekSummary.estCost, currencyCode, { compact: true })} /{' '}
                {formatCurrency(targets.weeklyBudget, currencyCode, { compact: true })}
              </div>
              <div className="text-[11px] text-[#6A6754]">{t.hero.weeklyBudget}</div>
            </button>
          </div>
        </div>
      </section>

      {/* Main Meal Planner Workspace */}
      <div
        ref={workspaceRef}
        className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 pb-24 sm:pb-20 space-y-5 min-w-0"
      >
        {/* Workspace Navigation Tabs & Contextual Summary */}
        <div className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-2xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-[#EAE4E0]/75 rounded-full overflow-x-auto">
            {tabMeta.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <BubbleButton
                  key={tab.id}
                  variant={isActive ? 'dark' : 'default'}
                  size="sm"
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-[#D9D0CB]' : 'text-[#6A6754]'
                    }`}
                  />
                  <span>{tab.label}</span>
                  {tab.id === 'grocery' && activeWeekSummary.uncheckedCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums opacity-75">
                      ({activeWeekSummary.uncheckedCount})
                    </span>
                  )}
                </BubbleButton>
              );
            })}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-3 px-1">
            {activeRunningTimer && (
              <button
                type="button"
                onClick={() => navigateAndScroll('prep')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2E2D24] text-[#FAF8F6] text-xs font-mono tabular-nums hover:bg-[#3B392D] transition-colors"
                title="View running prep timer"
              >
                <Timer className="w-3.5 h-3.5 text-[#E4A88E]" />
                <span>{formatTimerClock(activeRunningTimer.remainingSeconds)}</span>
              </button>
            )}
            <span className="text-xs text-[#6A6754] font-mono tabular-nums">
              {t.nav.weekOf} {activeWeekIndex + 1} / {planningHorizonWeeks} ·{' '}
              {formatWeekRangeLabel(activeWeekDates, intlLocale)}
            </span>
            <BubbleButton
              variant={guideOpen ? 'dark' : 'sage'}
              size="sm"
              onClick={() => setGuideOpen((o) => !o)}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{guideOpen ? t.guide.hideLabel : t.guide.toggleLabel}</span>
            </BubbleButton>
            {activeTab === 'calendar' && (
              <BubbleButton
                variant="terracotta"
                size="sm"
                onClick={() => setTemplatesModalOpen(true)}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.nav.templates}</span>
              </BubbleButton>
            )}
          </div>
        </div>

        {guideOpen && (
          <VisualHowToGuide
            onClose={() => setGuideOpen(false)}
            onSelectStep={(step) => {
              if (step === 'calendar') {
                navigateAndScroll('calendar');
              } else if (step === 'import') {
                setCustomMealMode('import');
                setCustomMealOpen(true);
              } else if (step === 'grocery') {
                navigateAndScroll('grocery');
              } else if (step === 'prep') {
                navigateAndScroll('prep');
              }
            }}
          />
        )}

        {/* Active View */}
        <main>
          {activeTab === 'calendar' && (
            <CalendarView
              weeksDates={weeksDates}
              activeWeekIndex={activeWeekIndex}
              onSelectWeek={setActiveWeekIndex}
              planningHorizonWeeks={planningHorizonWeeks}
              onChangeHorizon={setPlanningHorizonWeeks}
              daysMap={daysMap}
              recipes={recipes}
              recipesMap={recipesMap}
              favoriteIds={favoriteIds}
              targets={targets}
              onOpenAssignModal={(date, slot) => setAssignModalTarget({ date, slot })}
              onAssignMeal={handleAssignMeal}
              onMoveMeal={handleMoveMeal}
              onRemoveMeal={handleRemoveMeal}
              onUpdateServings={handleUpdateServings}
              onToggleLeftover={handleToggleLeftover}
              onUpdateNote={handleUpdateNote}
              onOpenRecipeDetail={(recipe) => setDetailRecipe(recipe)}
              onOpenTemplates={() => setTemplatesModalOpen(true)}
              onClearWeek={handleClearWeek}
            />
          )}

          {activeTab === 'recipes' && (
            <RecipeLibraryView
              recipes={recipes}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onSelectRecipe={(recipe) => setDetailRecipe(recipe)}
              onOpenCustomModal={() => {
                setCustomMealMode('manual');
                setCustomMealOpen(true);
              }}
              onOpenImportModal={() => {
                setCustomMealMode('import');
                setCustomMealOpen(true);
              }}
              hasServerImport={pushBackendAvailable}
            />
          )}

          {activeTab === 'grocery' && (
            <GroceryListView
              weeksDates={weeksDates}
              activeWeekIndex={activeWeekIndex}
              daysMap={daysMap}
              recipesMap={recipesMap}
              householdMultiplier={householdMultiplier}
              onChangeMultiplier={setHouseholdMultiplier}
              checkedKeys={checkedKeys}
              alreadyHaveKeys={alreadyHaveKeys}
              clearedKeys={clearedKeys}
              manualItems={manualItems}
              weeklyBudget={targets.weeklyBudget}
              pricing={pricing}
              onChangeCurrency={handleChangeCurrency}
              onChangeRegionalFactor={handleChangeRegionalFactor}
              onSetPriceOverride={handleSetPriceOverride}
              onClearPriceOverride={handleClearPriceOverride}
              onResetAllPrices={handleResetAllPrices}
              onUpdateManualItemPrice={handleUpdateManualItemPrice}
              onUpdateBudget={(weeklyBudget) =>
                setTargets((prev) => ({ ...prev, weeklyBudget }))
              }
              onToggleChecked={handleToggleGroceryChecked}
              onToggleAlreadyHave={handleToggleAlreadyHave}
              onClearCompleted={handleClearCompletedGroceries}
              onRestoreAllCleared={handleRestoreAllCleared}
              onAddManualItem={(item) => setManualItems((prev) => [item, ...prev])}
              onRemoveManualItem={(id) =>
                setManualItems((prev) => prev.filter((i) => i.id !== id))
              }
            />
          )}

          {activeTab === 'nutrition' && (
            <NutritionView
              weeksDates={weeksDates}
              activeWeekIndex={activeWeekIndex}
              onSelectWeek={setActiveWeekIndex}
              daysMap={daysMap}
              recipesMap={recipesMap}
              targets={targets}
              pricing={pricing}
              householdMultiplier={householdMultiplier}
              onUpdateTargets={setTargets}
              onApplyCalculatedPlan={handleApplyCalculatedPlan}
              onOpenRecipeDetail={(recipe) => setDetailRecipe(recipe)}
              onNavigateToCalendar={() => setActiveTab('calendar')}
            />
          )}

          {activeTab === 'prep' && (
            <PrepGuideView
              weeksDates={weeksDates}
              activeWeekIndex={activeWeekIndex}
              onSelectWeek={setActiveWeekIndex}
              daysMap={daysMap}
              recipes={recipes}
              recipesMap={recipesMap}
              householdMultiplier={householdMultiplier}
              weeklyBudget={targets.weeklyBudget}
              pricing={pricing}
              completedPrepTaskIds={completedPrepTaskIds}
              onTogglePrepTask={handleTogglePrepTask}
              onAssignBatchWithLeftover={handleAssignBatchWithLeftover}
              timers={timers}
              onStartTimer={handleStartTimer}
              onToggleTimer={handleToggleTimer}
              onResetTimer={handleResetTimer}
              onDeleteTimer={handleDeleteTimer}
              onAddTimerMinutes={handleAddTimerMinutes}
              habitReminders={habitReminders}
              notificationPermission={notificationPermission}
              pushBackendAvailable={pushBackendAvailable}
              pushSupported={isWebPushSupported()}
              pushSubscribed={pushSubscribed}
              pushBusy={pushBusy}
              onRequestNotifications={handleRequestNotifications}
              onDisablePush={handleDisablePush}
              onSendTestNotification={handleSendTestNotification}
              onExportCalendar={handleExportCalendar}
              onToggleReminder={handleToggleReminder}
              onUpdateReminderTime={handleUpdateReminderTime}
            />
          )}
        </main>

        <footer className="pt-3 pb-2 flex flex-col items-center gap-2.5 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#2E2D24]/88 border border-[#D9D0CB]/25 px-3.5 py-2 text-xs text-[#FAF8F6] shadow-sm">
            <span className="text-[#D9D0CB]">{t.nav.needHelp}</span>
            <a
              href={SUPPORT_MAILTO}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B86B4B] hover:bg-[#a65c3e] text-[#FAF8F6] font-semibold transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{t.intro.contactLabel} {SUPPORT_EMAIL}</span>
            </a>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(SUPPORT_EMAIL);
                  showToast(`${t.intro.copied} ${SUPPORT_EMAIL}`);
                } catch {
                  showToast(`${SUPPORT_EMAIL}`);
                }
              }}
              aria-label="Copy support email address"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3B392D] hover:bg-[#494637] border border-[#D9D0CB]/20 text-[11px] text-[#E5DFDA] transition-colors cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>{t.nav.copyEmail}</span>
            </button>
          </div>
          <p className="text-[11px] text-[#E5DFDA]/70">
            {t.nav.credits}
          </p>
        </footer>
      </div>

      {/* Modals */}
      <AssignMealModal
        open={Boolean(assignModalTarget)}
        date={assignModalTarget?.date || activeWeekDates[0] || ''}
        slot={assignModalTarget?.slot || 'dinner'}
        recipes={recipes}
        favoriteIds={favoriteIds}
        onClose={() => setAssignModalTarget(null)}
        onAssign={(recipeId, servings, isLeftover) => {
          if (!assignModalTarget) return;
          handleAssignMeal(
            assignModalTarget.date,
            assignModalTarget.slot,
            recipeId,
            servings,
            isLeftover
          );
        }}
      />

      <RecipeDetailModal
        recipe={detailRecipe}
        isFavorite={detailRecipe ? favoriteIds.has(detailRecipe.id) : false}
        pricing={pricing}
        onSetPriceOverride={handleSetPriceOverride}
        onClearPriceOverride={handleClearPriceOverride}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setDetailRecipe(null)}
        onAssignToDate={(recipeId, date, slot, servings) => {
          handleAssignMeal(date, slot, recipeId, servings, false);
          showToast('Meal added to calendar');
        }}
        availableDates={allPlannedDatesFlat}
      />

      <CustomRecipeModal
        open={customMealOpen}
        initialMode={customMealMode}
        hasServerImport={pushBackendAvailable}
        pricing={pricing}
        onClose={() => setCustomMealOpen(false)}
        onSaveRecipe={handleSaveCustomRecipe}
      />

      <ApplyTemplateModal
        open={templatesModalOpen}
        templates={allTemplates}
        targets={targets}
        recipes={recipes}
        activeWeekIndex={activeWeekIndex}
        planningHorizonWeeks={planningHorizonWeeks}
        pricing={pricing}
        onClose={() => setTemplatesModalOpen(false)}
        onApplyTemplate={handleApplyTemplate}
        onSaveCurrentAsTemplate={handleSaveCurrentAsTemplate}
      />

      <MaloxieAiDrawer
        visible
        paused={Boolean(
          authBusy ||
            detailRecipe ||
            assignModalTarget ||
            customMealOpen ||
            templatesModalOpen
        )}
        context={{
          activeWeekIndex,
          activeWeekDates,
          weeksDates,
          daysMap,
          recipes,
          recipesMap,
          targets,
          householdMultiplier,
          manualItems,
          favoriteIds,
          pricing,
        }}
        onApplyAction={handleApplyAiAction}
      />

      </div>
      )}

      {/* Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 px-4 py-2.5 bg-[#3B392D] text-[#FAF8F6] border border-[#908B6F]/40 text-xs font-medium rounded-lg shadow-lg flex items-center gap-2"
        >
          <Check className="w-3.5 h-3.5 text-[#D9D0CB]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <OfflineIndicator />
      </SoapBubbleMaterial>
    </div>
  );
}
