import type { DietaryTag, DifficultyLevel, GroceryCategory, MealSlotType } from '../types/mealPlanner';

export type SupportedLocale = 'en' | 'es' | 'pt' | 'it' | 'ja' | 'fr';

export interface LanguageOption {
  code: SupportedLocale;
  shortCode: string;
  nativeName: string;
  englishName: string;
  intlLocale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', shortCode: 'EN', nativeName: 'English', englishName: 'English', intlLocale: 'en-US' },
  { code: 'es', shortCode: 'ES', nativeName: 'Español', englishName: 'Spanish', intlLocale: 'es-ES' },
  { code: 'pt', shortCode: 'PT', nativeName: 'Português', englishName: 'Portuguese', intlLocale: 'pt-BR' },
  { code: 'it', shortCode: 'IT', nativeName: 'Italiano', englishName: 'Italian', intlLocale: 'it-IT' },
  { code: 'ja', shortCode: 'JA', nativeName: '日本語', englishName: 'Japanese', intlLocale: 'ja-JP' },
  { code: 'fr', shortCode: 'FR', nativeName: 'Français', englishName: 'French', intlLocale: 'fr-FR' },
];

export interface AppTranslations {
  languageLabel: string;
  intro: {
    weeklyMealSystem: string;
    studioLabel: string;
    headlineLine1: string;
    headlineLine2: string;
    subtitle: string;
    standaloneReadyPrefix: string;
    standaloneReadySuffix: string;
    signInWithGoogle: string;
    signingIn: string;
    cancel: string;
    useDemo: string;
    stuckDefaultMessage: string;
    openNewTabSignIn: string;
    tryAgainHere: string;
    embeddedLoopHint: string;
    defaultLoopHint: string;
    signInInNewTab: string;
    addToHomeScreen: string;
    contactLabel: string;
    copy: string;
    copied: string;
    deviceHint: string;
    replayHint: string;
    questionsHint: string;
    pressEnterDemo: string;
    welcomeBack: string;
    restoringAccount: string;
    yourSignedInAccount: string;
  };
  nav: {
    calendarShort: string;
    recipesShort: string;
    groceryShort: string;
    nutritionShort: string;
    prepShort: string;
    calendarFull: string;
    recipesFull: string;
    groceryFull: string;
    nutritionFull: string;
    prepFull: string;
    demoIntro: string;
    signIn: string;
    quickAddMeal: string;
    addMealShort: string;
    templates: string;
    weekOf: string;
    switchAccount: string;
    switching: string;
    signOut: string;
    staysSignedIn: string;
    synced: string;
    syncing: string;
    syncIssue: string;
    retrySync: string;
    cloudSynced: string;
    account: string;
    signedIn: string;
    needHelp: string;
    copyEmail: string;
    credits: string;
    dismiss: string;
  };
  hero: {
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    mealsPlanned: string;
    avgKcalDay: string;
    weeklyBudget: string;
  };
  slots: Record<MealSlotType, string>;
  categories: Record<GroceryCategory, string>;
  dietary: Record<'All' | DietaryTag, string>;
  difficulty: Record<'All' | DifficultyLevel, string>;
  calendar: {
    wkShort: string;
    planAhead: string;
    weekUnitSingle: string;
    weekUnitPlural: string;
    weekDetail: string;
    allWeeks: string;
    mealTemplates: string;
    clearWeek: string;
    dragTray: string;
    blankPromptKicker: string;
    blankPromptTitle: string;
    blankPromptDesc: string;
    addFirstMeal: string;
    browseTemplates: string;
    assignMeal: string;
    quickRecipes: string;
    allFilter: string;
    favoritesFilter: string;
    quickFilter: string;
    dragHint: string;
    dailyNotesPlaceholder: string;
    leftover: string;
    copyLeftover: string;
    servingsShort: string;
    weeklyMealsGallery: string;
    noMealsWeek: string;
  };
  recipes: {
    searchPlaceholder: string;
    all: string;
    favorites: string;
    importRecipe: string;
    importPasteRecipe: string;
    quickAddMeal: string;
    anyCookTime: string;
    under20Min: string;
    under35Min: string;
    allDifficulties: string;
    favoriteMeals: string;
    viewAll: string;
    emptySearch: string;
    resetFilters: string;
    showcase: string;
    showcaseHint: string;
    masonryView: string;
    gridView: string;
    allRecipes: string;
    viewRecipe: string;
  };
  grocery: {
    thisWeek: string;
    twoWeeks: string;
    allWeeks: string;
    household: string;
    currencyAndScale: string;
    regionalScale: string;
    budgetTarget: string;
    spentEst: string;
    addItemPlaceholder: string;
    addItemBtn: string;
    bulkEditPrices: string;
    doneEditing: string;
    clearChecked: string;
    restoreCleared: string;
    resetPrices: string;
    alreadyHavePantry: string;
    emptyList: string;
    allCategories: string;
    needed: string;
    checked: string;
  };
  nutrition: {
    macroStudio: string;
    tdeeEstimator: string;
    goalPresets: string;
    dailyTargets: string;
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
    weeklyBudget: string;
    applyPlan: string;
    topContributors: string;
    goalLabels: {
      'fat-loss': string;
      balanced: string;
      'high-protein': string;
      'low-carb': string;
      performance: string;
    };
    emptyPrompt: string;
    goToCalendar: string;
  };
  prep: {
    sundayChecklist: string;
    kitchenTimers: string;
    startTimer: string;
    customTimerPlaceholder: string;
    habitReminders: string;
    enableNotifications: string;
    exportCalendar: string;
    batchLeftovers: string;
    categorySpend: string;
    wasteTips: string;
    noTasksYet: string;
  };
  modals: {
    addTo: string;
    bestFor: string;
    favorites: string;
    allRecipes: string;
    servings: string;
    markLeftover: string;
    searchPlaceholder: string;
    noMatches: string;
    assign: string;
    ingredients: string;
    instructions: string;
    chefsTechnique: string;
    smartSwaps: string;
    batchStorage: string;
    scheduleMeal: string;
    addToPlan: string;
    addedToCalendar: string;
    close: string;
    pasteRecipeText: string;
    pasteStep1: string;
    pasteStep2: string;
    pasteStep3: string;
    loadSample: string;
    extractRecipe: string;
    saveRecipe: string;
    applyTemplate: string;
    mealTemplatesTitle: string;
  };
  ai: {
    assistantTitle: string;
    launcherSub: string;
    newChat: string;
    placeholder: string;
    quickPrompts: string[];
  };
  guide: {
    toggleLabel: string;
    hideLabel: string;
    sectionTitle: string;
    sectionSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
  };
}

export const TRANSLATIONS: Record<SupportedLocale, AppTranslations> = {
  en: {
    languageLabel: 'Language',
    intro: {
      weeklyMealSystem: 'Weekly Meal System',
      studioLabel: 'Kitchen & Nutrition Studio',
      headlineLine1: 'Plan meals that',
      headlineLine2: 'actually stick.',
      subtitle:
        'Sign in to sync your weekly menus, imported web recipes, smart grocery lists, and macro targets across devices—or try the full interactive demo.',
      standaloneReadyPrefix: 'Full browser tab ready — tap',
      standaloneReadySuffix: 'below to connect your account.',
      signInWithGoogle: 'Sign in with Google',
      signingIn: 'Signing in...',
      cancel: 'Cancel',
      useDemo: 'Use Demo',
      stuckDefaultMessage:
        'Sign-in seems stuck or looping here. Open Maloxie in a new tab to sign in with Google directly.',
      openNewTabSignIn: 'Open in new tab to sign in',
      tryAgainHere: 'Try again here',
      embeddedLoopHint: 'Sign-in looping or blocked in this preview?',
      defaultLoopHint: 'Sign-in stuck in a loop?',
      signInInNewTab: 'Sign in in a new tab',
      addToHomeScreen: 'Add to Home Screen',
      contactLabel: 'Contact',
      copy: 'Copy',
      copied: 'Copied',
      deviceHint:
        'Stays signed in on this device · Switch Google accounts anytime · Demo saves locally',
      replayHint: 'Click the emblem to replay',
      questionsHint: 'Questions or issues? Email',
      pressEnterDemo: 'Press Enter for Demo',
      welcomeBack: 'Welcome back',
      restoringAccount: 'Restoring',
      yourSignedInAccount: 'your signed-in account',
    },
    nav: {
      calendarShort: 'Calendar',
      recipesShort: 'Recipes',
      groceryShort: 'Grocery List',
      nutritionShort: 'Nutrition',
      prepShort: 'Prep Guide',
      calendarFull: 'Meal Calendar',
      recipesFull: 'Recipe Library',
      groceryFull: 'Grocery List',
      nutritionFull: 'Nutrition & Targets',
      prepFull: 'Prep & Kitchen Guide',
      demoIntro: 'Demo · Intro',
      signIn: 'Sign In',
      quickAddMeal: 'Quick-Add Meal',
      addMealShort: 'Add Meal',
      templates: 'Templates',
      weekOf: 'Week',
      switchAccount: 'Switch Google account',
      switching: 'Switching...',
      signOut: 'Sign out',
      staysSignedIn: 'Stays signed in',
      synced: 'Synced',
      syncing: 'Syncing...',
      syncIssue: 'Sync issue',
      retrySync: 'Retry sync',
      cloudSynced: 'Cloud synced',
      account: 'Account',
      signedIn: 'Signed in',
      needHelp: 'Need help or spotted an issue?',
      copyEmail: 'Copy email',
      credits: 'All components used are from React Bits and React Drops',
      dismiss: 'Dismiss',
    },
    hero: {
      titlePrefix: 'Plan meals that',
      titleAccent: 'actually stick',
      subtitle:
        'Schedule multi-week menus, auto-build smart grocery lists, and track daily targets.',
      mealsPlanned: 'meals planned',
      avgKcalDay: 'avg kcal / day',
      weeklyBudget: 'weekly budget',
    },
    slots: {
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snacks: 'Snacks',
    },
    categories: {
      Produce: 'Produce',
      'Meat & Fish': 'Meat & Fish',
      'Dairy & Eggs': 'Dairy & Eggs',
      'Bakery & Grains': 'Bakery & Grains',
      Frozen: 'Frozen',
      Pantry: 'Pantry',
      'Spices & Oils': 'Spices & Oils',
    },
    dietary: {
      All: 'All',
      'High Protein': 'High Protein',
      'Low Carb': 'Low Carb',
      Vegetarian: 'Vegetarian',
      'Gluten-Free': 'Gluten-Free',
      'Dairy-Free': 'Dairy-Free',
      Budget: 'Budget',
      Quick: 'Quick',
      'Batch Friendly': 'Batch Friendly',
    },
    difficulty: {
      All: 'All Difficulties',
      Easy: 'Easy',
      Medium: 'Medium',
      Chef: 'Chef',
    },
    calendar: {
      wkShort: 'Wk',
      planAhead: 'Plan ahead:',
      weekUnitSingle: 'Week',
      weekUnitPlural: 'Weeks',
      weekDetail: 'Week Detail',
      allWeeks: 'All Weeks',
      mealTemplates: 'Meal Templates',
      clearWeek: 'Clear Week',
      dragTray: 'Drag Tray',
      blankPromptKicker: 'Blank meal calendar',
      blankPromptTitle: 'Make your own meal calendar',
      blankPromptDesc:
        'Your calendar starts empty so you can plan the meals you actually want to eat. Click + Assign meal on any day slot below, drag recipes from the tray, or apply a starter template.',
      addFirstMeal: 'Add First Meal',
      browseTemplates: 'Browse Templates',
      assignMeal: 'Assign meal',
      quickRecipes: 'Recipe Drag Tray',
      allFilter: 'All',
      favoritesFilter: 'Favorites',
      quickFilter: 'Quick',
      dragHint: 'Drag onto any day slot',
      dailyNotesPlaceholder: 'Add prep or schedule note...',
      leftover: 'Leftover',
      copyLeftover: 'Carry leftover to next day',
      servingsShort: 'serv',
      weeklyMealsGallery: 'This Week’s Dishes',
      noMealsWeek: 'No meals assigned yet',
    },
    recipes: {
      searchPlaceholder: 'Search recipes, ingredients, or flavors...',
      all: 'All',
      favorites: 'Favorites',
      importRecipe: 'Import Recipe',
      importPasteRecipe: 'Import / Paste Recipe',
      quickAddMeal: 'Quick-Add Meal',
      anyCookTime: 'Any Cook Time',
      under20Min: '20 min or less',
      under35Min: '35 min or less',
      allDifficulties: 'All Difficulties',
      favoriteMeals: 'Favorite Meals',
      viewAll: 'View all',
      emptySearch: 'No recipes match your active search or dietary filters.',
      resetFilters: 'Reset Filters',
      showcase: 'Recipe Showcase',
      showcaseHint: 'Use arrows, drag, scroll, or click a card to zoom into focus',
      masonryView: 'Masonry',
      gridView: 'Grid',
      allRecipes: 'All Recipes',
      viewRecipe: 'View Recipe',
    },
    grocery: {
      thisWeek: 'This Week',
      twoWeeks: 'Next 2 Weeks',
      allWeeks: 'All Planned Weeks',
      household: 'Household Servings',
      currencyAndScale: 'Currency & Regional Pricing',
      regionalScale: 'Store Price Level',
      budgetTarget: 'Weekly Budget',
      spentEst: 'Estimated Total',
      addItemPlaceholder: 'Add extra grocery item...',
      addItemBtn: 'Add Item',
      bulkEditPrices: 'Edit Local Prices',
      doneEditing: 'Done Editing',
      clearChecked: 'Clear Checked',
      restoreCleared: 'Restore Cleared',
      resetPrices: 'Reset Custom Prices',
      alreadyHavePantry: 'Already in Pantry',
      emptyList: 'No grocery items for this range yet.',
      allCategories: 'All Categories',
      needed: 'Needed',
      checked: 'Checked',
    },
    nutrition: {
      macroStudio: 'Macro Studio',
      tdeeEstimator: 'TDEE Estimator',
      goalPresets: 'Goal Presets',
      dailyTargets: 'Daily Macro Targets',
      calories: 'Calories',
      protein: 'Protein',
      carbs: 'Carbs',
      fat: 'Fat',
      weeklyBudget: 'Weekly Budget',
      applyPlan: 'Apply Calculated Plan',
      topContributors: 'Top Meal Contributors',
      goalLabels: {
        'fat-loss': 'Fat Loss',
        balanced: 'Balanced',
        'high-protein': 'High Protein',
        'low-carb': 'Low Carb',
        performance: 'Endurance',
      },
      emptyPrompt: 'Plan at least one meal on your calendar to analyze weekly nutrition.',
      goToCalendar: 'Go to Calendar',
    },
    prep: {
      sundayChecklist: 'Sunday Prep Checklist',
      kitchenTimers: 'Kitchen Timers',
      startTimer: 'Start Timer',
      customTimerPlaceholder: 'Timer label (e.g. Rice)...',
      habitReminders: 'Prep & Habit Reminders',
      enableNotifications: 'Enable Alerts',
      exportCalendar: 'Export .ICS',
      batchLeftovers: 'Batch Cook & Leftovers',
      categorySpend: 'Spend by Aisle',
      wasteTips: 'Zero-Waste Tips',
      noTasksYet: 'Assign meals this week to generate your Sunday prep workflow.',
    },
    modals: {
      addTo: 'Add to',
      bestFor: 'Best for',
      favorites: 'Favorites',
      allRecipes: 'All Recipes',
      servings: 'Servings:',
      markLeftover: 'Mark as leftover',
      searchPlaceholder: 'Search recipes or dietary tags...',
      noMatches: 'No matching recipes found. Try switching to All Recipes.',
      assign: 'Assign',
      ingredients: 'Ingredients',
      instructions: 'Instructions',
      chefsTechnique: "Chef's Technique",
      smartSwaps: 'Smart Swaps & Variations',
      batchStorage: 'Batch, Storage & Reheating',
      scheduleMeal: 'Schedule meal:',
      addToPlan: 'Add to Plan',
      addedToCalendar: 'Added to Calendar',
      close: 'Close modal',
      pasteRecipeText: 'Paste Recipe Text',
      pasteStep1: 'Copy recipe text from any site',
      pasteStep2: 'Paste it below',
      pasteStep3: 'Auto-fill recipe card',
      loadSample: 'Try Sample Recipe',
      extractRecipe: 'Extract Recipe',
      saveRecipe: 'Save Recipe',
      applyTemplate: 'Apply Template',
      mealTemplatesTitle: 'Weekly Meal Templates',
    },
    ai: {
      assistantTitle: 'Maloxie AI',
      launcherSub: 'Plan & feedback',
      newChat: 'New chat',
      placeholder: 'Ask Maloxie AI to plan, swap, or audit your week...',
      quickPrompts: [
        'Review my week',
        'Create a high-protein week',
        'Fill my empty slots',
        'Quick 20-minute weeknight plan',
        'Vegetarian week plan',
      ],
    },
    guide: {
      toggleLabel: 'Visual Guide',
      hideLabel: 'Hide Guide',
      sectionTitle: 'How to Use Maloxie in 4 Visual Steps',
      sectionSubtitle: 'Click any visual card below to jump straight to that tool',
      step1Title: '01 · Plan Your Week',
      step1Desc: 'Tap + Assign meal or drag recipe cards onto Breakfast, Lunch, Dinner, and Snacks.',
      step2Title: '02 · Paste Any Recipe',
      step2Desc: 'Copy recipe text from any website or notes, paste it in, and fill ingredients automatically.',
      step3Title: '03 · Shop by Aisle',
      step3Desc: 'Planned meals merge into an aisle-sorted grocery list. Tap Have it for pantry staples.',
      step4Title: '04 · Prep & Timers',
      step4Desc: 'Follow your weekend batch checklist, run kitchen timers, and carry leftovers forward.',
    },
  },

  es: {
    languageLabel: 'Idioma',
    intro: {
      weeklyMealSystem: 'Sistema Semanal de Comidas',
      studioLabel: 'Estudio de Cocina y Nutrición',
      headlineLine1: 'Planifica comidas que',
      headlineLine2: 'sí mantienes.',
      subtitle:
        'Inicia sesión para sincronizar menús semanales, recetas importadas, listas inteligentes y metas de macros en todos tus dispositivos, o prueba la demo completa.',
      standaloneReadyPrefix: 'Pestaña lista — toca',
      standaloneReadySuffix: 'abajo para conectar tu cuenta.',
      signInWithGoogle: 'Iniciar sesión con Google',
      signingIn: 'Iniciando sesión...',
      cancel: 'Cancelar',
      useDemo: 'Usar Demo',
      stuckDefaultMessage:
        'Parece que el inicio de sesión se bloqueó aquí. Abre Maloxie en una nueva pestaña para entrar con Google.',
      openNewTabSignIn: 'Abrir en nueva pestaña',
      tryAgainHere: 'Reintentar aquí',
      embeddedLoopHint: '¿Problemas al iniciar sesión en esta vista?',
      defaultLoopHint: '¿El inicio de sesión se repite?',
      signInInNewTab: 'Entrar en nueva pestaña',
      addToHomeScreen: 'Añadir a inicio',
      contactLabel: 'Contacto',
      copy: 'Copiar',
      copied: 'Copiado',
      deviceHint:
        'Sesión guardada en este dispositivo · Cambia de cuenta cuando quieras · La demo se guarda localmente',
      replayHint: 'Toca el emblema para repetir',
      questionsHint: '¿Dudas o fallos? Escribe a',
      pressEnterDemo: 'Pulsa Enter para la Demo',
      welcomeBack: 'Bienvenido de nuevo',
      restoringAccount: 'Restaurando',
      yourSignedInAccount: 'tu cuenta guardada',
    },
    nav: {
      calendarShort: 'Calendario',
      recipesShort: 'Recetas',
      groceryShort: 'Compras',
      nutritionShort: 'Nutrición',
      prepShort: 'Preparación',
      calendarFull: 'Calendario de Comidas',
      recipesFull: 'Recetario',
      groceryFull: 'Lista de Compras',
      nutritionFull: 'Nutrición y Metas',
      prepFull: 'Guía de Cocina y Prep',
      demoIntro: 'Demo · Inicio',
      signIn: 'Entrar',
      quickAddMeal: 'Añadir Comida',
      addMealShort: 'Añadir',
      templates: 'Plantillas',
      weekOf: 'Semana',
      switchAccount: 'Cambiar cuenta de Google',
      switching: 'Cambiando...',
      signOut: 'Cerrar sesión',
      staysSignedIn: 'Sesión activa',
      synced: 'Sincronizado',
      syncing: 'Sincronizando...',
      syncIssue: 'Error de sync',
      retrySync: 'Reintentar sync',
      cloudSynced: 'Nube sincronizada',
      account: 'Cuenta',
      signedIn: 'Conectado',
      needHelp: '¿Necesitas ayuda o viste un error?',
      copyEmail: 'Copiar correo',
      credits: 'Componentes de React Bits y React Drops',
      dismiss: 'Cerrar',
    },
    hero: {
      titlePrefix: 'Planifica comidas que',
      titleAccent: 'sí mantienes',
      subtitle:
        'Organiza menús multissemana, genera listas de compras inteligentes y controla tus metas diarias.',
      mealsPlanned: 'comidas planificadas',
      avgKcalDay: 'kcal prom. / día',
      weeklyBudget: 'presupuesto semanal',
    },
    slots: {
      breakfast: 'Desayuno',
      lunch: 'Almuerzo',
      dinner: 'Cena',
      snacks: 'Snacks',
    },
    categories: {
      Produce: 'Frutas y Verduras',
      'Meat & Fish': 'Carnes y Pescado',
      'Dairy & Eggs': 'Lácteos y Huevos',
      'Bakery & Grains': 'Panadería y Granos',
      Frozen: 'Congelados',
      Pantry: 'Despensa',
      'Spices & Oils': 'Especias y Aceites',
    },
    dietary: {
      All: 'Todas',
      'High Protein': 'Alta Proteína',
      'Low Carb': 'Bajo en Carbos',
      Vegetarian: 'Vegetariana',
      'Gluten-Free': 'Sin Gluten',
      'Dairy-Free': 'Sin Lácteos',
      Budget: 'Económica',
      Quick: 'Rápida',
      'Batch Friendly': 'Para Batch',
    },
    difficulty: {
      All: 'Todas las dificultades',
      Easy: 'Fácil',
      Medium: 'Media',
      Chef: 'Chef',
    },
    calendar: {
      wkShort: 'Sem',
      planAhead: 'Planificar:',
      weekUnitSingle: 'Semana',
      weekUnitPlural: 'Semanas',
      weekDetail: 'Vista Semanal',
      allWeeks: 'Todas las Semanas',
      mealTemplates: 'Plantillas',
      clearWeek: 'Vaciar Semana',
      dragTray: 'Bandeja Rápida',
      blankPromptKicker: 'Calendario en blanco',
      blankPromptTitle: 'Crea tu propio calendario de comidas',
      blankPromptDesc:
        'Tu calendario empieza vacío para que elijas lo que realmente quieres comer. Toca + Asignar comida abajo, arrastra recetas o aplica una plantilla inicial.',
      addFirstMeal: 'Añadir Primera Comida',
      browseTemplates: 'Ver Plantillas',
      assignMeal: 'Asignar comida',
      quickRecipes: 'Bandeja de Recetas',
      allFilter: 'Todas',
      favoritesFilter: 'Favoritas',
      quickFilter: 'Rápidas',
      dragHint: 'Arrastra a cualquier día',
      dailyNotesPlaceholder: 'Añadir nota del día...',
      leftover: 'Sobras',
      copyLeftover: 'Pasar sobras al día siguiente',
      servingsShort: 'porc.',
      weeklyMealsGallery: 'Platos de la Semana',
      noMealsWeek: 'Sin comidas asignadas aún',
    },
    recipes: {
      searchPlaceholder: 'Buscar recetas, ingredientes o sabores...',
      all: 'Todas',
      favorites: 'Favoritas',
      importRecipe: 'Importar Receta',
      importPasteRecipe: 'Importar / Pegar Receta',
      quickAddMeal: 'Nueva Receta',
      anyCookTime: 'Cualquier tiempo',
      under20Min: '20 min o menos',
      under35Min: '35 min o menos',
      allDifficulties: 'Toda dificultad',
      favoriteMeals: 'Comidas Favoritas',
      viewAll: 'Ver todas',
      emptySearch: 'Ninguna receta coincide con tu búsqueda o filtros.',
      resetFilters: 'Restablecer Filtros',
      showcase: 'Galería de Recetas',
      showcaseHint: 'Usa las flechas, arrastra o toca una tarjeta para ampliarla',
      masonryView: 'Mosaico',
      gridView: 'Cuadrícula',
      allRecipes: 'Todas las Recetas',
      viewRecipe: 'Ver Receta',
    },
    grocery: {
      thisWeek: 'Esta Semana',
      twoWeeks: '2 Semanas',
      allWeeks: 'Todas las Semanas',
      household: 'Porciones del Hogar',
      currencyAndScale: 'Moneda y Precios Regionales',
      regionalScale: 'Nivel de Precios',
      budgetTarget: 'Presupuesto Semanal',
      spentEst: 'Total Estimado',
      addItemPlaceholder: 'Añadir artículo extra...',
      addItemBtn: 'Añadir',
      bulkEditPrices: 'Editar Precios Locales',
      doneEditing: 'Listo',
      clearChecked: 'Limpiar Marcados',
      restoreCleared: 'Restaurar',
      resetPrices: 'Restablecer Precios',
      alreadyHavePantry: 'Ya en Despensa',
      emptyList: 'No hay artículos en la lista para estas fechas.',
      allCategories: 'Todas las Categorías',
      needed: 'Por comprar',
      checked: 'Comprado',
    },
    nutrition: {
      macroStudio: 'Estudio de Macros',
      tdeeEstimator: 'Calculadora TDEE',
      goalPresets: 'Objetivos Rápidos',
      dailyTargets: 'Metas Diarias de Macros',
      calories: 'Calorías',
      protein: 'Proteína',
      carbs: 'Carbohidratos',
      fat: 'Grasas',
      weeklyBudget: 'Presupuesto Semanal',
      applyPlan: 'Aplicar Plan Calculado',
      topContributors: 'Mayores Aportes',
      goalLabels: {
        'fat-loss': 'Pérdida de Grasa',
        balanced: 'Equilibrado',
        'high-protein': 'Alta Proteína',
        'low-carb': 'Bajo en Carbos',
        performance: 'Resistencia',
      },
      emptyPrompt: 'Planifica al menos una comida en el calendario para ver tu nutrición.',
      goToCalendar: 'Ir al Calendario',
    },
    prep: {
      sundayChecklist: 'Lista de Prep Dominical',
      kitchenTimers: 'Temporizadores de Cocina',
      startTimer: 'Iniciar',
      customTimerPlaceholder: 'Nombre (ej. Arroz)...',
      habitReminders: 'Recordatorios de Cocina',
      enableNotifications: 'Activar Alertas',
      exportCalendar: 'Exportar .ICS',
      batchLeftovers: 'Cocina en Lote y Sobras',
      categorySpend: 'Gasto por Pasillo',
      wasteTips: 'Consejos Cero Desperdicio',
      noTasksYet: 'Asigna comidas esta semana para generar tu guía de preparación.',
    },
    modals: {
      addTo: 'Añadir a',
      bestFor: 'Ideal para',
      favorites: 'Favoritas',
      allRecipes: 'Todas las Recetas',
      servings: 'Porciones:',
      markLeftover: 'Marcar como sobras',
      searchPlaceholder: 'Buscar recetas o etiquetas...',
      noMatches: 'No se encontraron recetas. Prueba cambiar a Todas.',
      assign: 'Asignar',
      ingredients: 'Ingredientes',
      instructions: 'Instrucciones',
      chefsTechnique: 'Técnica del Chef',
      smartSwaps: 'Sustituciones y Variantes',
      batchStorage: 'Conservación y Recalentado',
      scheduleMeal: 'Programar comida:',
      addToPlan: 'Añadir al Plan',
      addedToCalendar: 'Añadida al Calendario',
      close: 'Cerrar ventana',
      pasteRecipeText: 'Pegar Texto de Receta',
      pasteStep1: 'Copia el texto de cualquier receta',
      pasteStep2: 'Pégalo aquí abajo',
      pasteStep3: 'Rellena la tarjeta automáticamente',
      loadSample: 'Probar Ejemplo',
      extractRecipe: 'Extraer Receta',
      saveRecipe: 'Guardar Receta',
      applyTemplate: 'Aplicar Plantilla',
      mealTemplatesTitle: 'Plantillas Semanales',
    },
    ai: {
      assistantTitle: 'Maloxie AI',
      launcherSub: 'Plan y consejos',
      newChat: 'Nuevo chat',
      placeholder: 'Pídele a Maloxie AI planificar, cambiar o revisar tu semana...',
      quickPrompts: [
        'Revisar mi semana',
        'Crear semana alta en proteína',
        'Rellenar espacios vacíos',
        'Plan rápido de 20 minutos',
        'Plan vegetariano semanal',
      ],
    },
    guide: {
      toggleLabel: 'Guía Visual',
      hideLabel: 'Ocultar Guía',
      sectionTitle: 'Cómo Usar Maloxie en 4 Pasos Visuales',
      sectionSubtitle: 'Toca cualquier tarjeta para abrir directamente esa herramienta',
      step1Title: '01 · Planifica Tu Semana',
      step1Desc: 'Pulsa + Asignar comida o arrastra recetas a Desayuno, Almuerzo, Cena y Snacks.',
      step2Title: '02 · Pega Cualquier Receta',
      step2Desc: 'Copia texto de cualquier web o notas, pégalo y rellena ingredientes y macros al instante.',
      step3Title: '03 · Compra por Pasillo',
      step3Desc: 'Tus comidas generan la lista por pasillos; marca Ya en Despensa lo que ya tienes.',
      step4Title: '04 · Cocina y Temporizadores',
      step4Desc: 'Sigue tu checklist de preparación, activa temporizadores y pasa sobras al día siguiente.',
    },
  },

  pt: {
    languageLabel: 'Idioma',
    intro: {
      weeklyMealSystem: 'Sistema Semanal de Refeições',
      studioLabel: 'Estúdio de Cozinha e Nutrição',
      headlineLine1: 'Planeje refeições que',
      headlineLine2: 'realmente funcionam.',
      subtitle:
        'Entre para sincronizar cardápios semanais, receitas importadas, listas de compras inteligentes e metas de macros em todos os dispositivos — ou teste a demo completa.',
      standaloneReadyPrefix: 'Aba pronta — toque em',
      standaloneReadySuffix: 'abaixo para conectar sua conta.',
      signInWithGoogle: 'Entrar com Google',
      signingIn: 'Entrando...',
      cancel: 'Cancelar',
      useDemo: 'Usar Demo',
      stuckDefaultMessage:
        'O login parece travado aqui. Abra o Maloxie em uma nova aba para entrar diretamente com o Google.',
      openNewTabSignIn: 'Abrir em nova aba',
      tryAgainHere: 'Tentar aqui novamente',
      embeddedLoopHint: 'O login travou nesta visualização?',
      defaultLoopHint: 'Login preso em loop?',
      signInInNewTab: 'Entrar em nova aba',
      addToHomeScreen: 'Adicionar à Tela Inicial',
      contactLabel: 'Contato',
      copy: 'Copiar',
      copied: 'Copiado',
      deviceHint:
        'Permanece conectado neste dispositivo · Troque de conta a qualquer momento · Demo salva localmente',
      replayHint: 'Clique no emblema para repetir',
      questionsHint: 'Dúvidas ou problemas? Escreva para',
      pressEnterDemo: 'Pressione Enter para Demo',
      welcomeBack: 'Bem-vindo de volta',
      restoringAccount: 'Restaurando',
      yourSignedInAccount: 'sua conta conectada',
    },
    nav: {
      calendarShort: 'Calendário',
      recipesShort: 'Receitas',
      groceryShort: 'Compras',
      nutritionShort: 'Nutrição',
      prepShort: 'Preparo',
      calendarFull: 'Calendário de Refeições',
      recipesFull: 'Biblioteca de Receitas',
      groceryFull: 'Lista de Compras',
      nutritionFull: 'Nutrição e Metas',
      prepFull: 'Guia de Preparo',
      demoIntro: 'Demo · Início',
      signIn: 'Entrar',
      quickAddMeal: 'Adicionar Refeição',
      addMealShort: 'Adicionar',
      templates: 'Modelos',
      weekOf: 'Semana',
      switchAccount: 'Trocar conta Google',
      switching: 'Trocando...',
      signOut: 'Sair',
      staysSignedIn: 'Conectado',
      synced: 'Sincronizado',
      syncing: 'Sincronizando...',
      syncIssue: 'Erro de sync',
      retrySync: 'Tentar novamente',
      cloudSynced: 'Nuvem sincronizada',
      account: 'Conta',
      signedIn: 'Conectado',
      needHelp: 'Precisa de ajuda ou achou um problema?',
      copyEmail: 'Copiar e-mail',
      credits: 'Componentes de React Bits e React Drops',
      dismiss: 'Dispensar',
    },
    hero: {
      titlePrefix: 'Planeje refeições que',
      titleAccent: 'realmente funcionam',
      subtitle:
        'Organize cardápios semanais, crie listas de compras automáticas e acompanhe metas diárias.',
      mealsPlanned: 'refeições planejadas',
      avgKcalDay: 'média kcal / dia',
      weeklyBudget: 'orçamento semanal',
    },
    slots: {
      breakfast: 'Café da Manhã',
      lunch: 'Almoço',
      dinner: 'Jantar',
      snacks: 'Lanches',
    },
    categories: {
      Produce: 'Hortifrúti',
      'Meat & Fish': 'Carnes e Peixes',
      'Dairy & Eggs': 'Laticínios e Ovos',
      'Bakery & Grains': 'Padaria e Grãos',
      Frozen: 'Congelados',
      Pantry: 'Despensa',
      'Spices & Oils': 'Temperos e Óleos',
    },
    dietary: {
      All: 'Todas',
      'High Protein': 'Rica em Proteína',
      'Low Carb': 'Low Carb',
      Vegetarian: 'Vegetariana',
      'Gluten-Free': 'Sem Glúten',
      'Dairy-Free': 'Sem Lactose',
      Budget: 'Econômica',
      Quick: 'Rápida',
      'Batch Friendly': 'Para Marmitas',
    },
    difficulty: {
      All: 'Todas as dificuldades',
      Easy: 'Fácil',
      Medium: 'Média',
      Chef: 'Chef',
    },
    calendar: {
      wkShort: 'Sem',
      planAhead: 'Planejar:',
      weekUnitSingle: 'Semana',
      weekUnitPlural: 'Semanas',
      weekDetail: 'Detalhes da Semana',
      allWeeks: 'Todas as Semanas',
      mealTemplates: 'Modelos de Cardápio',
      clearWeek: 'Limpar Semana',
      dragTray: 'Bandeja Rápida',
      blankPromptKicker: 'Calendário em branco',
      blankPromptTitle: 'Monte seu próprio calendário alimentar',
      blankPromptDesc:
        'Seu calendário começa vazio para você escolher o que realmente gosta de comer. Clique em + Atribuir refeição abaixo, arraste receitas ou aplique um modelo.',
      addFirstMeal: 'Adicionar 1ª Refeição',
      browseTemplates: 'Ver Modelos',
      assignMeal: 'Atribuir refeição',
      quickRecipes: 'Bandeja de Receitas',
      allFilter: 'Todas',
      favoritesFilter: 'Favoritas',
      quickFilter: 'Rápidas',
      dragHint: 'Arraste para qualquer dia',
      dailyNotesPlaceholder: 'Adicionar nota do dia...',
      leftover: 'Sobra',
      copyLeftover: 'Repetir sobra no dia seguinte',
      servingsShort: 'porç.',
      weeklyMealsGallery: 'Pratos da Semana',
      noMealsWeek: 'Nenhuma refeição ainda',
    },
    recipes: {
      searchPlaceholder: 'Buscar receitas, ingredientes ou sabores...',
      all: 'Todas',
      favorites: 'Favoritas',
      importRecipe: 'Importar Receita',
      importPasteRecipe: 'Importar / Colar Receita',
      quickAddMeal: 'Nova Receita',
      anyCookTime: 'Qualquer tempo',
      under20Min: '20 min ou menos',
      under35Min: '35 min ou menos',
      allDifficulties: 'Toda dificuldade',
      favoriteMeals: 'Refeições Favoritas',
      viewAll: 'Ver todas',
      emptySearch: 'Nenhuma receita corresponde aos filtros ativos.',
      resetFilters: 'Limpar Filtros',
      showcase: 'Vitrine de Receitas',
      showcaseHint: 'Use as setas, arraste ou clique em um card para ampliar',
      masonryView: 'Mosaico',
      gridView: 'Grade',
      allRecipes: 'Todas as Receitas',
      viewRecipe: 'Ver Receita',
    },
    grocery: {
      thisWeek: 'Esta Semana',
      twoWeeks: '2 Semanas',
      allWeeks: 'Todas as Semanas',
      household: 'Porções da Casa',
      currencyAndScale: 'Moeda e Preços Regionais',
      regionalScale: 'Nível de Preços',
      budgetTarget: 'Orçamento Semanal',
      spentEst: 'Total Estimado',
      addItemPlaceholder: 'Adicionar item extra...',
      addItemBtn: 'Adicionar',
      bulkEditPrices: 'Editar Preços Locais',
      doneEditing: 'Concluir',
      clearChecked: 'Limpar Marcados',
      restoreCleared: 'Restaurar',
      resetPrices: 'Redefinir Preços',
      alreadyHavePantry: 'Já tenho em casa',
      emptyList: 'Nenhum item na lista para este período.',
      allCategories: 'Todas as Categorias',
      needed: 'Falta comprar',
      checked: 'No carrinho',
    },
    nutrition: {
      macroStudio: 'Estúdio de Macros',
      tdeeEstimator: 'Calculadora TDEE',
      goalPresets: 'Metas Prontas',
      dailyTargets: 'Metas Diárias de Macros',
      calories: 'Calorias',
      protein: 'Proteína',
      carbs: 'Carboidratos',
      fat: 'Gorduras',
      weeklyBudget: 'Orçamento Semanal',
      applyPlan: 'Aplicar Plano Calculado',
      topContributors: 'Principais Fontes',
      goalLabels: {
        'fat-loss': 'Perda de Gordura',
        balanced: 'Equilibrado',
        'high-protein': 'Alta Proteína',
        'low-carb': 'Low Carb',
        performance: 'Resistência',
      },
      emptyPrompt: 'Planeje pelo menos uma refeição no calendário para analisar a nutrição.',
      goToCalendar: 'Ir ao Calendário',
    },
    prep: {
      sundayChecklist: 'Checklist de Preparo',
      kitchenTimers: 'Cronômetros de Cozinha',
      startTimer: 'Iniciar',
      customTimerPlaceholder: 'Nome (ex. Arroz)...',
      habitReminders: 'Lembretes de Hábito',
      enableNotifications: 'Ativar Alertas',
      exportCalendar: 'Exportar .ICS',
      batchLeftovers: 'Marmitas e Sobras',
      categorySpend: 'Gasto por Seção',
      wasteTips: 'Dicas Desperdício Zero',
      noTasksYet: 'Atribua refeições esta semana para gerar seu plano de preparo.',
    },
    modals: {
      addTo: 'Adicionar em',
      bestFor: 'Ideal para',
      favorites: 'Favoritas',
      allRecipes: 'Todas as Receitas',
      servings: 'Porções:',
      markLeftover: 'Marcar como sobra',
      searchPlaceholder: 'Buscar receitas ou tags...',
      noMatches: 'Nenhuma receita encontrada. Tente mudar para Todas.',
      assign: 'Atribuir',
      ingredients: 'Ingredientes',
      instructions: 'Modo de Preparo',
      chefsTechnique: 'Técnica do Chef',
      smartSwaps: 'Substituições e Variações',
      batchStorage: 'Armazenamento e Reaquecimento',
      scheduleMeal: 'Agendar refeição:',
      addToPlan: 'Adicionar ao Plano',
      addedToCalendar: 'Adicionado ao Calendário',
      close: 'Fechar janela',
      pasteRecipeText: 'Colar Texto da Receita',
      pasteStep1: 'Copie o texto de qualquer site',
      pasteStep2: 'Cole aqui embaixo',
      pasteStep3: 'Preencher cartão automaticamente',
      loadSample: 'Testar Exemplo',
      extractRecipe: 'Extrair Receita',
      saveRecipe: 'Salvar Receita',
      applyTemplate: 'Aplicar Modelo',
      mealTemplatesTitle: 'Modelos Semanais',
    },
    ai: {
      assistantTitle: 'Maloxie AI',
      launcherSub: 'Plano e análise',
      newChat: 'Nova conversa',
      placeholder: 'Peça à Maloxie AI para planejar, trocar ou revisar sua semana...',
      quickPrompts: [
        'Revisar minha semana',
        'Criar semana rica em proteína',
        'Preencher horários vazios',
        'Plano rápido de 20 minutos',
        'Plano vegetariano semanal',
      ],
    },
    guide: {
      toggleLabel: 'Guia Visual',
      hideLabel: 'Ocultar Guia',
      sectionTitle: 'Como Usar o Maloxie em 4 Passos Visuais',
      sectionSubtitle: 'Clique em qualquer cartão abaixo para abrir a ferramenta',
      step1Title: '01 · Planeje a Semana',
      step1Desc: 'Clique em + Atribuir refeição ou arraste receitas para Café, Almoço, Jantar e Lanches.',
      step2Title: '02 · Cole Qualquer Receita',
      step2Desc: 'Copie o texto de qualquer site ou notas, cole e preencha ingredientes e macros automaticamente.',
      step3Title: '03 · Lista por Seção',
      step3Desc: 'As refeições geram compras organizadas por seção; marque Já tenho para itens de despensa.',
      step4Title: '04 · Preparo e Timers',
      step4Desc: 'Acompanhe o checklist do fim de semana, use cronômetros e reaproveite sobras.',
    },
  },

  it: {
    languageLabel: 'Lingua',
    intro: {
      weeklyMealSystem: 'Sistema Pasti Settimanale',
      studioLabel: 'Studio Cucina e Nutrizione',
      headlineLine1: 'Pianifica pasti che',
      headlineLine2: 'funzionano davvero.',
      subtitle:
        'Accedi per sincronizzare menu settimanali, ricette importate, liste della spesa intelligenti e obiettivi macro su tutti i dispositivi — oppure prova la demo completa.',
      standaloneReadyPrefix: 'Scheda pronta — tocca',
      standaloneReadySuffix: 'qui sotto per collegare il tuo account.',
      signInWithGoogle: 'Accedi con Google',
      signingIn: 'Accesso in corso...',
      cancel: 'Annulla',
      useDemo: 'Usa Demo',
      stuckDefaultMessage:
        'L’accesso sembra bloccato qui. Apri Maloxie in una nuova scheda per accedere direttamente con Google.',
      openNewTabSignIn: 'Apri in nuova scheda',
      tryAgainHere: 'Riprova qui',
      embeddedLoopHint: 'Accesso bloccato in questa anteprima?',
      defaultLoopHint: 'Accesso in loop?',
      signInInNewTab: 'Accedi in nuova scheda',
      addToHomeScreen: 'Aggiungi a Home',
      contactLabel: 'Contatto',
      copy: 'Copia',
      copied: 'Copiato',
      deviceHint:
        'Resta connesso su questo dispositivo · Cambia account Google quando vuoi · La demo salva in locale',
      replayHint: 'Clicca il logo per rivedere',
      questionsHint: 'Domande o problemi? Scrivi a',
      pressEnterDemo: 'Premi Invio per Demo',
      welcomeBack: 'Bentornato',
      restoringAccount: 'Ripristino di',
      yourSignedInAccount: 'il tuo account salvato',
    },
    nav: {
      calendarShort: 'Calendario',
      recipesShort: 'Ricette',
      groceryShort: 'Spesa',
      nutritionShort: 'Nutrizione',
      prepShort: 'Prep',
      calendarFull: 'Calendario Pasti',
      recipesFull: 'Ricettario',
      groceryFull: 'Lista della Spesa',
      nutritionFull: 'Nutrizione e Obiettivi',
      prepFull: 'Guida Cucina e Prep',
      demoIntro: 'Demo · Inizio',
      signIn: 'Accedi',
      quickAddMeal: 'Aggiungi Pasto',
      addMealShort: 'Aggiungi',
      templates: 'Modelli',
      weekOf: 'Settimana',
      switchAccount: 'Cambia account Google',
      switching: 'Cambio...',
      signOut: 'Esci',
      staysSignedIn: 'Sempre connesso',
      synced: 'Sincronizzato',
      syncing: 'Sincronizzazione...',
      syncIssue: 'Errore sync',
      retrySync: 'Riprova sync',
      cloudSynced: 'Cloud sincronizzato',
      account: 'Account',
      signedIn: 'Connesso',
      needHelp: 'Serve aiuto o hai trovato un bug?',
      copyEmail: 'Copia email',
      credits: 'Componenti di React Bits e React Drops',
      dismiss: 'Chiudi',
    },
    hero: {
      titlePrefix: 'Pianifica pasti che',
      titleAccent: 'funzionano davvero',
      subtitle:
        'Organizza menu multisettimanali, crea liste della spesa automatiche e monitora i macro giornalieri.',
      mealsPlanned: 'pasti pianificati',
      avgKcalDay: 'kcal medie / giorno',
      weeklyBudget: 'budget settimanale',
    },
    slots: {
      breakfast: 'Colazione',
      lunch: 'Pranzo',
      dinner: 'Cena',
      snacks: 'Spuntini',
    },
    categories: {
      Produce: 'Frutta e Verdura',
      'Meat & Fish': 'Carne e Pesce',
      'Dairy & Eggs': 'Latticini e Uova',
      'Bakery & Grains': 'Pane e Cereali',
      Frozen: 'Surgelati',
      Pantry: 'Dispensa',
      'Spices & Oils': 'Spezie e Oli',
    },
    dietary: {
      All: 'Tutte',
      'High Protein': 'Alto Proteico',
      'Low Carb': 'Low Carb',
      Vegetarian: 'Vegetariano',
      'Gluten-Free': 'Senza Glutine',
      'Dairy-Free': 'Senza Lattosio',
      Budget: 'Economico',
      Quick: 'Veloce',
      'Batch Friendly': 'Batch Cooking',
    },
    difficulty: {
      All: 'Tutte le difficoltà',
      Easy: 'Facile',
      Medium: 'Media',
      Chef: 'Chef',
    },
    calendar: {
      wkShort: 'Sett',
      planAhead: 'Pianifica:',
      weekUnitSingle: 'Settimana',
      weekUnitPlural: 'Settimane',
      weekDetail: 'Dettaglio Settimana',
      allWeeks: 'Tutte le Settimane',
      mealTemplates: 'Modelli Pasti',
      clearWeek: 'Svuota Settimana',
      dragTray: 'Vassoio Rapido',
      blankPromptKicker: 'Calendario vuoto',
      blankPromptTitle: 'Crea il tuo calendario dei pasti',
      blankPromptDesc:
        'Il calendario parte vuoto così puoi scegliere i piatti che ami davvero. Clicca + Assegna pasto qui sotto, trascina le ricette o applica un modello.',
      addFirstMeal: 'Aggiungi Primo Pasto',
      browseTemplates: 'Sfoglia Modelli',
      assignMeal: 'Assegna pasto',
      quickRecipes: 'Vassoio Ricette',
      allFilter: 'Tutte',
      favoritesFilter: 'Preferite',
      quickFilter: 'Veloci',
      dragHint: 'Trascina su un giorno',
      dailyNotesPlaceholder: 'Aggiungi nota giornaliera...',
      leftover: 'Avanzo',
      copyLeftover: 'Porta avanzo al giorno dopo',
      servingsShort: 'porz.',
      weeklyMealsGallery: 'Piatti della Settimana',
      noMealsWeek: 'Nessun pasto assegnato',
    },
    recipes: {
      searchPlaceholder: 'Cerca ricette, ingredienti o sapori...',
      all: 'Tutte',
      favorites: 'Preferite',
      importRecipe: 'Importa Ricetta',
      importPasteRecipe: 'Importa / Incolla Ricetta',
      quickAddMeal: 'Nuova Ricetta',
      anyCookTime: 'Qualsiasi tempo',
      under20Min: '20 min o meno',
      under35Min: '35 min o meno',
      allDifficulties: 'Tutte le difficoltà',
      favoriteMeals: 'Piatti Preferiti',
      viewAll: 'Vedi tutte',
      emptySearch: 'Nessuna ricetta corrisponde ai filtri attivi.',
      resetFilters: 'Azzera Filtri',
      showcase: 'Vetrina Ricette',
      showcaseHint: 'Usa le frecce, trascina o clicca una scheda per ingrandire',
      masonryView: 'Mosaico',
      gridView: 'Griglia',
      allRecipes: 'Tutte le Ricette',
      viewRecipe: 'Vedi Ricetta',
    },
    grocery: {
      thisWeek: 'Questa Settimana',
      twoWeeks: '2 Settimane',
      allWeeks: 'Tutte le Settimane',
      household: 'Porzioni Famiglia',
      currencyAndScale: 'Valuta e Prezzi Locali',
      regionalScale: 'Fascia Prezzi',
      budgetTarget: 'Budget Settimanale',
      spentEst: 'Totale Stimato',
      addItemPlaceholder: 'Aggiungi articolo extra...',
      addItemBtn: 'Aggiungi',
      bulkEditPrices: 'Modifica Prezzi Locali',
      doneEditing: 'Fine',
      clearChecked: 'Rimuovi Spuntati',
      restoreCleared: 'Ripristina',
      resetPrices: 'Ripristina Prezzi',
      alreadyHavePantry: 'Già in Dispensa',
      emptyList: 'Nessun articolo per questo intervallo.',
      allCategories: 'Tutte le Categorie',
      needed: 'Da comprare',
      checked: 'Nel carrello',
    },
    nutrition: {
      macroStudio: 'Studio Macro',
      tdeeEstimator: 'Calcolatore TDEE',
      goalPresets: 'Obiettivi Rapidi',
      dailyTargets: 'Target Macro Giornalieri',
      calories: 'Calorie',
      protein: 'Proteine',
      carbs: 'Carboidrati',
      fat: 'Grassi',
      weeklyBudget: 'Budget Settimanale',
      applyPlan: 'Applica Piano Calcolato',
      topContributors: 'Piatti Principali',
      goalLabels: {
        'fat-loss': 'Dimagrimento',
        balanced: 'Bilanciato',
        'high-protein': 'Alto Proteico',
        'low-carb': 'Low Carb',
        performance: 'Resistenza',
      },
      emptyPrompt: 'Pianifica almeno un pasto nel calendario per analizzare i nutrienti.',
      goToCalendar: 'Vai al Calendario',
    },
    prep: {
      sundayChecklist: 'Checklist Prep Domenicale',
      kitchenTimers: 'Timer da Cucina',
      startTimer: 'Avvia Timer',
      customTimerPlaceholder: 'Etichetta (es. Riso)...',
      habitReminders: 'Promemoria Abitudini',
      enableNotifications: 'Attiva Avvisi',
      exportCalendar: 'Esporta .ICS',
      batchLeftovers: 'Batch Cooking e Avanzi',
      categorySpend: 'Spesa per Reparto',
      wasteTips: 'Consigli Zero Sprechi',
      noTasksYet: 'Assegna pasti questa settimana per generare la lista di preparazione.',
    },
    modals: {
      addTo: 'Aggiungi a',
      bestFor: 'Ideale per',
      favorites: 'Preferite',
      allRecipes: 'Tutte le Ricette',
      servings: 'Porzioni:',
      markLeftover: 'Segna come avanzo',
      searchPlaceholder: 'Cerca ricette o tag...',
      noMatches: 'Nessuna ricetta trovata. Prova Tutte le Ricette.',
      assign: 'Assegna',
      ingredients: 'Ingredienti',
      instructions: 'Istruzioni',
      chefsTechnique: 'Tecnica dello Chef',
      smartSwaps: 'Varianti e Sostituzioni',
      batchStorage: 'Conservazione e Riscaldamento',
      scheduleMeal: 'Programma pasto:',
      addToPlan: 'Aggiungi al Piano',
      addedToCalendar: 'Aggiunto al Calendario',
      close: 'Chiudi finestra',
      pasteRecipeText: 'Incolla Testo Ricetta',
      pasteStep1: 'Copia il testo da qualsiasi sito',
      pasteStep2: 'Incollalo qui sotto',
      pasteStep3: 'Compila automaticamente',
      loadSample: 'Prova Esempio',
      extractRecipe: 'Estrai Ricetta',
      saveRecipe: 'Salva Ricetta',
      applyTemplate: 'Applica Modello',
      mealTemplatesTitle: 'Modelli Settimanali',
    },
    ai: {
      assistantTitle: 'Maloxie AI',
      launcherSub: 'Piani e consigli',
      newChat: 'Nuova chat',
      placeholder: 'Chiedi a Maloxie AI di pianificare o controllare la settimana...',
      quickPrompts: [
        'Controlla la mia settimana',
        'Crea settimana iperproteica',
        'Riempi gli spazi vuoti',
        'Piano veloce da 20 minuti',
        'Piano settimanale vegetariano',
      ],
    },
    guide: {
      toggleLabel: 'Guida Visiva',
      hideLabel: 'Nascondi Guida',
      sectionTitle: 'Come Usare Maloxie in 4 Passaggi Visivi',
      sectionSubtitle: 'Tocca qualsiasi scheda per aprire subito lo strumento',
      step1Title: '01 · Pianifica la Settimana',
      step1Desc: 'Tocca + Assegna pasto o trascina ricette su Colazione, Pranzo, Cena e Spuntini.',
      step2Title: '02 · Incolla Una Ricetta',
      step2Desc: 'Copia il testo da qualsiasi sito o note, incollalo e compila ingredienti e macro in automatico.',
      step3Title: '03 · Spesa per Reparto',
      step3Desc: 'I pasti creano la lista ordinata per reparto; segna ciò che hai già in dispensa.',
      step4Title: '04 · Prep e Timer',
      step4Desc: 'Segui la checklist della domenica, avvia i timer da cucina e porta gli avanzi al giorno dopo.',
    },
  },

  ja: {
    languageLabel: '言語',
    intro: {
      weeklyMealSystem: '週間食事プランシステム',
      studioLabel: 'キッチン＆栄養スタジオ',
      headlineLine1: '続けられる',
      headlineLine2: '食事プランを。',
      subtitle:
        'ログインして週間メニュー、保存したレシピ、スマート買い物リスト、マクロ目標をすべての端末で同期。デモモードでも全機能を試せます。',
      standaloneReadyPrefix: 'タブの準備ができました — 下の',
      standaloneReadySuffix: 'をタップして接続してください。',
      signInWithGoogle: 'Googleでログイン',
      signingIn: 'ログイン中...',
      cancel: 'キャンセル',
      useDemo: 'デモを使う',
      stuckDefaultMessage:
        'この画面でログインが止まっているようです。新しいタブでMaloxieを開いてGoogleでログインしてください。',
      openNewTabSignIn: '新しいタブで開く',
      tryAgainHere: 'ここで再試行',
      embeddedLoopHint: 'プレビュー画面でログインが止まりますか？',
      defaultLoopHint: 'ログインが進まない場合：',
      signInInNewTab: '新しいタブでログイン',
      addToHomeScreen: 'ホーム画面に追加',
      contactLabel: 'お問い合わせ',
      copy: 'コピー',
      copied: 'コピー済み',
      deviceHint:
        'この端末でログイン維持 · Googleアカウントの切り替え自由 · デモは端末に保存',
      replayHint: 'ロゴをクリックして再生',
      questionsHint: 'ご質問・不具合はこちら：',
      pressEnterDemo: 'Enterキーでデモ開始',
      welcomeBack: 'おかえりなさい',
      restoringAccount: '復元中：',
      yourSignedInAccount: 'ログイン済みアカウント',
    },
    nav: {
      calendarShort: 'カレンダー',
      recipesShort: 'レシピ',
      groceryShort: '買い物',
      nutritionShort: '栄養',
      prepShort: '下ごしらえ',
      calendarFull: '食事カレンダー',
      recipesFull: 'レシピ一覧',
      groceryFull: '買い物リスト',
      nutritionFull: '栄養＆目標',
      prepFull: '下ごしらえガイド',
      demoIntro: 'デモ · トップ',
      signIn: 'ログイン',
      quickAddMeal: '料理を追加',
      addMealShort: '追加',
      templates: 'テンプレート',
      weekOf: '第',
      switchAccount: 'Googleアカウント切替',
      switching: '切替中...',
      signOut: 'ログアウト',
      staysSignedIn: 'ログイン維持中',
      synced: '同期済み',
      syncing: '同期中...',
      syncIssue: '同期エラー',
      retrySync: '再同期',
      cloudSynced: 'クラウド同期済み',
      account: 'アカウント',
      signedIn: 'ログイン中',
      needHelp: 'お困りですか？お問い合わせ：',
      copyEmail: 'メールをコピー',
      credits: 'React Bits & React Drops のコンポーネントを使用',
      dismiss: '閉じる',
    },
    hero: {
      titlePrefix: '続けられる',
      titleAccent: '食事プランを',
      subtitle:
        '数週間分の献立作成、買い物リストの自動生成、日々の栄養目標をひとつの画面で管理。',
      mealsPlanned: '予定の食事数',
      avgKcalDay: '1日平均 kcal',
      weeklyBudget: '週間予算',
    },
    slots: {
      breakfast: '朝食',
      lunch: '昼食',
      dinner: '夕食',
      snacks: '間食',
    },
    categories: {
      Produce: '青果',
      'Meat & Fish': '肉・魚',
      'Dairy & Eggs': '乳製品・卵',
      'Bakery & Grains': 'パン・穀物',
      Frozen: '冷凍食品',
      Pantry: '乾物・保存食',
      'Spices & Oils': '調味料・油',
    },
    dietary: {
      All: 'すべて',
      'High Protein': '高タンパク',
      'Low Carb': '低糖質',
      Vegetarian: 'ベジタリアン',
      'Gluten-Free': 'グルテンフリー',
      'Dairy-Free': '乳製品不使用',
      Budget: '節約',
      Quick: '時短',
      'Batch Friendly': '作り置き向き',
    },
    difficulty: {
      All: 'すべての難易度',
      Easy: '簡単',
      Medium: '普通',
      Chef: '本格',
    },
    calendar: {
      wkShort: '週',
      planAhead: '計画期間:',
      weekUnitSingle: '週間',
      weekUnitPlural: '週間',
      weekDetail: '週間詳細',
      allWeeks: '全週間表示',
      mealTemplates: '献立テンプレート',
      clearWeek: '今週をクリア',
      dragTray: 'レシピトレイ',
      blankPromptKicker: '空の食事カレンダー',
      blankPromptTitle: '自分だけの献立カレンダーを作ろう',
      blankPromptDesc:
        'カレンダーは最初から空なので、本当に食べたい料理だけを自由に組めます。下の「+ 料理を割り当て」を押すか、トレイからドラッグ、またはテンプレートを使えます。',
      addFirstMeal: '最初の料理を追加',
      browseTemplates: 'テンプレートを見る',
      assignMeal: '料理を割り当て',
      quickRecipes: 'クイックレシピトレイ',
      allFilter: 'すべて',
      favoritesFilter: 'お気に入り',
      quickFilter: '時短',
      dragHint: '各日の枠へドラッグ',
      dailyNotesPlaceholder: 'メモを追加...',
      leftover: '残り物活用',
      copyLeftover: '翌日に残り物を回す',
      servingsShort: '人前',
      weeklyMealsGallery: '今週の料理ギャラリー',
      noMealsWeek: 'まだ料理が予定されていません',
    },
    recipes: {
      searchPlaceholder: 'レシピ・食材・味付けを検索...',
      all: 'すべて',
      favorites: 'お気に入り',
      importRecipe: 'レシピを取り込む',
      importPasteRecipe: 'レシピ貼り付け・取込',
      quickAddMeal: '新規レシピ作成',
      anyCookTime: '調理時間すべて',
      under20Min: '20分以内',
      under35Min: '35分以内',
      allDifficulties: 'すべての難易度',
      favoriteMeals: 'お気に入りの料理',
      viewAll: 'すべて見る',
      emptySearch: '条件に一致するレシピが見つかりません。',
      resetFilters: 'フィルター解除',
      showcase: 'レシピショーケース',
      showcaseHint: '矢印・ドラッグ・クリックでレシピカードに注目できます',
      masonryView: 'タイル表示',
      gridView: 'グリッド',
      allRecipes: 'すべてのレシピ',
      viewRecipe: 'レシピを見る',
    },
    grocery: {
      thisWeek: '今週分',
      twoWeeks: '2週間分',
      allWeeks: '全期間分',
      household: '人数・分量倍率',
      currencyAndScale: '通貨と地域価格設定',
      regionalScale: '物価水準',
      budgetTarget: '週間予算',
      spentEst: '予想合計',
      addItemPlaceholder: '追加の買い物アイテム...',
      addItemBtn: '追加',
      bulkEditPrices: '現地価格を編集',
      doneEditing: '完了',
      clearChecked: '購入済みを整理',
      restoreCleared: '元に戻す',
      resetPrices: '価格をリセット',
      alreadyHavePantry: '自宅の在庫あり',
      emptyList: 'この期間の買い物アイテムはありません。',
      allCategories: 'すべてのカテゴリ',
      needed: '必要',
      checked: '購入済み',
    },
    nutrition: {
      macroStudio: 'マクロ管理',
      tdeeEstimator: 'TDEE計算機',
      goalPresets: '目標プリセット',
      dailyTargets: '1日の栄養目標',
      calories: 'カロリー',
      protein: 'タンパク質',
      carbs: '炭水化物',
      fat: '脂質',
      weeklyBudget: '週間予算',
      applyPlan: '計算結果を適用',
      topContributors: '主な栄養源レシピ',
      goalLabels: {
        'fat-loss': '減量',
        balanced: 'バランス',
        'high-protein': '高タンパク',
        'low-carb': '低糖質',
        performance: '持久力',
      },
      emptyPrompt: '栄養分析を表示するには、カレンダーに1品以上追加してください。',
      goToCalendar: 'カレンダーへ',
    },
    prep: {
      sundayChecklist: '週末まとめ仕込みリスト',
      kitchenTimers: 'キッチンタイマー',
      startTimer: '開始',
      customTimerPlaceholder: 'タイマー名 (例: ご飯)...',
      habitReminders: 'リマインダー設定',
      enableNotifications: '通知を有効化',
      exportCalendar: '.ICS出力',
      batchLeftovers: '作り置き＆残り物',
      categorySpend: '売場別支出',
      wasteTips: '食品ロス削減ヒント',
      noTasksYet: '今週の料理を設定すると、下ごしらえ手順が自動作成されます。',
    },
    modals: {
      addTo: '追加先：',
      bestFor: 'おすすめ：',
      favorites: 'お気に入り',
      allRecipes: 'すべてのレシピ',
      servings: '分量:',
      markLeftover: '残り物として登録',
      searchPlaceholder: 'レシピ名やタグで検索...',
      noMatches: '該当レシピがありません。「すべてのレシピ」をお試しください。',
      assign: '割り当て',
      ingredients: '材料',
      instructions: '作り方',
      chefsTechnique: 'プロのコツ',
      smartSwaps: '代用・アレンジ',
      batchStorage: '保存・温め直し',
      scheduleMeal: '予定に追加:',
      addToPlan: 'プランに追加',
      addedToCalendar: 'カレンダーに追加済み',
      close: '閉じる',
      pasteRecipeText: 'レシピテキストを貼り付け',
      pasteStep1: 'サイトからレシピをコピー',
      pasteStep2: '下の欄に貼り付け',
      pasteStep3: 'カードを自動作成',
      loadSample: 'サンプルを入力',
      extractRecipe: 'レシピを抽出',
      saveRecipe: 'レシピを保存',
      applyTemplate: 'テンプレート適用',
      mealTemplatesTitle: '週間献立テンプレート',
    },
    ai: {
      assistantTitle: 'Maloxie AI',
      launcherSub: '献立相談・提案',
      newChat: '新しいチャット',
      placeholder: 'Maloxie AIに献立の作成や見直しを頼む...',
      quickPrompts: [
        '今週のプランを見直す',
        '高タンパクな1週間を作成',
        '空き枠を自動で埋める',
        '20分以内の時短プラン',
        'ベジタリアン週間プラン',
      ],
    },
    guide: {
      toggleLabel: 'ビジュアルガイド',
      hideLabel: 'ガイドを閉じる',
      sectionTitle: 'Maloxieの使い方：4つのステップ',
      sectionSubtitle: '下のカードをクリックすると各機能へすぐに移動できます',
      step1Title: '01 · 1週間を計画する',
      step1Desc: '「＋料理を割り当て」を押すか、レシピを朝食・昼食・夕食・間食へドラッグします。',
      step2Title: '02 · レシピを貼り付ける',
      step2Desc: 'サイトやメモから文章をコピーして貼り付けるだけで、材料と栄養を自動入力します。',
      step3Title: '03 · 売場別に買い物',
      step3Desc: '献立から買い物リストを自動作成。自宅にある食材はワンタップで除外できます。',
      step4Title: '04 · 仕込み＆タイマー',
      step4Desc: '週末のまとめ仕込みリストや調理タイマーを使って、残り物も翌日へ引き継げます。',
    },
  },

  fr: {
    languageLabel: 'Langue',
    intro: {
      weeklyMealSystem: 'Système Hebdomadaire de Repas',
      studioLabel: 'Studio Cuisine & Nutrition',
      headlineLine1: 'Planifiez des repas',
      headlineLine2: 'qui tiennent vraiment.',
      subtitle:
        'Connectez-vous pour synchroniser vos menus, recettes importées, listes de courses intelligentes et objectifs macros sur tous vos appareils — ou testez la démo complète.',
      standaloneReadyPrefix: 'Onglet prêt — appuyez sur',
      standaloneReadySuffix: 'ci-dessous pour connecter votre compte.',
      signInWithGoogle: 'Se connecter avec Google',
      signingIn: 'Connexion...',
      cancel: 'Annuler',
      useDemo: 'Mode Démo',
      stuckDefaultMessage:
        'La connexion semble bloquée ici. Ouvrez Maloxie dans un nouvel onglet pour vous connecter avec Google.',
      openNewTabSignIn: 'Ouvrir dans un nouvel onglet',
      tryAgainHere: 'Réessayer ici',
      embeddedLoopHint: 'Connexion bloquée dans cet aperçu ?',
      defaultLoopHint: 'Connexion bloquée en boucle ?',
      signInInNewTab: 'Se connecter dans un nouvel onglet',
      addToHomeScreen: "Ajouter à l'écran d'accueil",
      contactLabel: 'Contact',
      copy: 'Copier',
      copied: 'Copié',
      deviceHint:
        'Reste connecté sur cet appareil · Changez de compte Google à tout moment · La démo reste locale',
      replayHint: "Cliquez sur l'emblème pour rejouer",
      questionsHint: 'Questions ou soucis ? Écrivez à',
      pressEnterDemo: 'Entrée pour la Démo',
      welcomeBack: 'Bon retour',
      restoringAccount: 'Restauration de',
      yourSignedInAccount: 'votre compte connecté',
    },
    nav: {
      calendarShort: 'Calendrier',
      recipesShort: 'Recettes',
      groceryShort: 'Courses',
      nutritionShort: 'Nutrition',
      prepShort: 'Prépa',
      calendarFull: 'Calendrier des Repas',
      recipesFull: 'Livre de Recettes',
      groceryFull: 'Liste de Courses',
      nutritionFull: 'Nutrition & Objectifs',
      prepFull: 'Guide Cuisine & Prépa',
      demoIntro: 'Démo · Accueil',
      signIn: 'Connexion',
      quickAddMeal: 'Ajouter un Repas',
      addMealShort: 'Ajouter',
      templates: 'Modèles',
      weekOf: 'Semaine',
      switchAccount: 'Changer de compte Google',
      switching: 'Changement...',
      signOut: 'Déconnexion',
      staysSignedIn: 'Session active',
      synced: 'Synchronisé',
      syncing: 'Synchro...',
      syncIssue: 'Erreur synchro',
      retrySync: 'Réessayer',
      cloudSynced: 'Cloud synchronisé',
      account: 'Compte',
      signedIn: 'Connecté',
      needHelp: "Besoin d'aide ou un souci ?",
      copyEmail: "Copier l'e-mail",
      credits: 'Composants de React Bits et React Drops',
      dismiss: 'Fermer',
    },
    hero: {
      titlePrefix: 'Planifiez des repas',
      titleAccent: 'qui tiennent vraiment',
      subtitle:
        'Organisez vos menus sur plusieurs semaines, générez vos courses et suivez vos macros quotidiennes.',
      mealsPlanned: 'repas planifiés',
      avgKcalDay: 'kcal moy. / jour',
      weeklyBudget: 'budget hebdo',
    },
    slots: {
      breakfast: 'Petit-déj',
      lunch: 'Déjeuner',
      dinner: 'Dîner',
      snacks: 'Collations',
    },
    categories: {
      Produce: 'Fruits & Légumes',
      'Meat & Fish': 'Viandes & Poissons',
      'Dairy & Eggs': 'Crèmerie & Œufs',
      'Bakery & Grains': 'Boulangerie & Céréales',
      Frozen: 'Surgelés',
      Pantry: 'Épicerie',
      'Spices & Oils': 'Épices & Huiles',
    },
    dietary: {
      All: 'Toutes',
      'High Protein': 'Riche en Protéines',
      'Low Carb': 'Low Carb',
      Vegetarian: 'Végétarien',
      'Gluten-Free': 'Sans Gluten',
      'Dairy-Free': 'Sans Lactose',
      Budget: 'Économique',
      Quick: 'Rapide',
      'Batch Friendly': 'Batch Cooking',
    },
    difficulty: {
      All: 'Toutes difficultés',
      Easy: 'Facile',
      Medium: 'Moyen',
      Chef: 'Chef',
    },
    calendar: {
      wkShort: 'Sem',
      planAhead: 'Horizon :',
      weekUnitSingle: 'Semaine',
      weekUnitPlural: 'Semaines',
      weekDetail: 'Vue Semaine',
      allWeeks: 'Toutes les Semaines',
      mealTemplates: 'Modèles de Menus',
      clearWeek: 'Vider la Semaine',
      dragTray: 'Palette Rapide',
      blankPromptKicker: 'Calendrier vierge',
      blankPromptTitle: 'Composez votre calendrier de repas',
      blankPromptDesc:
        'Votre calendrier démarre vide pour que vous choisissiez ce que vous aimez vraiment manger. Cliquez + Assigner un repas ci-dessous, glissez une recette ou appliquez un modèle.',
      addFirstMeal: 'Ajouter un 1er Repas',
      browseTemplates: 'Voir les Modèles',
      assignMeal: 'Assigner un repas',
      quickRecipes: 'Palette de Recettes',
      allFilter: 'Toutes',
      favoritesFilter: 'Favorites',
      quickFilter: 'Rapides',
      dragHint: 'Glisser sur un jour',
      dailyNotesPlaceholder: 'Ajouter une note...',
      leftover: 'Reste',
      copyLeftover: 'Reporter le reste au lendemain',
      servingsShort: 'part(s)',
      weeklyMealsGallery: 'Plats de la Semaine',
      noMealsWeek: 'Aucun repas planifié',
    },
    recipes: {
      searchPlaceholder: 'Chercher recettes, ingrédients ou saveurs...',
      all: 'Toutes',
      favorites: 'Favorites',
      importRecipe: 'Importer Recette',
      importPasteRecipe: 'Importer / Coller Recette',
      quickAddMeal: 'Nouvelle Recette',
      anyCookTime: 'Toute durée',
      under20Min: '20 min ou moins',
      under35Min: '35 min ou moins',
      allDifficulties: 'Toute difficulté',
      favoriteMeals: 'Plats Favoris',
      viewAll: 'Tout voir',
      emptySearch: 'Aucune recette ne correspond à vos filtres.',
      resetFilters: 'Réinitialiser',
      showcase: 'Vitrine des Recettes',
      showcaseHint: 'Flèches, glisser ou cliquer sur une carte pour zoomer',
      masonryView: 'Mosaïque',
      gridView: 'Grille',
      allRecipes: 'Toutes les Recettes',
      viewRecipe: 'Voir la Recette',
    },
    grocery: {
      thisWeek: 'Cette Semaine',
      twoWeeks: '2 Semaines',
      allWeeks: 'Toutes les Semaines',
      household: 'Parts du Foyer',
      currencyAndScale: 'Devise & Prix Locaux',
      regionalScale: 'Niveau de Prix',
      budgetTarget: 'Budget Hebdo',
      spentEst: 'Total Estimé',
      addItemPlaceholder: 'Ajouter un article...',
      addItemBtn: 'Ajouter',
      bulkEditPrices: 'Modifier Prix Locaux',
      doneEditing: 'Terminé',
      clearChecked: 'Retirer Cochés',
      restoreCleared: 'Restaurer',
      resetPrices: 'Réinitialiser Prix',
      alreadyHavePantry: 'Déjà au Placard',
      emptyList: 'Aucun article pour cette période.',
      allCategories: 'Toutes Catégories',
      needed: 'À acheter',
      checked: 'Dans le panier',
    },
    nutrition: {
      macroStudio: 'Studio Macros',
      tdeeEstimator: 'Calculateur TDEE',
      goalPresets: 'Objectifs Rapides',
      dailyTargets: 'Objectifs Quotidiens',
      calories: 'Calories',
      protein: 'Protéines',
      carbs: 'Glucides',
      fat: 'Lipides',
      weeklyBudget: 'Budget Hebdo',
      applyPlan: 'Appliquer ce Plan',
      topContributors: 'Principaux Apports',
      goalLabels: {
        'fat-loss': 'Perte de Gras',
        balanced: 'Équilibré',
        'high-protein': 'Riche en Protéines',
        'low-carb': 'Low Carb',
        performance: 'Endurance',
      },
      emptyPrompt: 'Planifiez au moins un repas pour analyser vos apports nutritionnels.',
      goToCalendar: 'Aller au Calendrier',
    },
    prep: {
      sundayChecklist: 'Checklist Prépa du Dimanche',
      kitchenTimers: 'Minuteurs Cuisine',
      startTimer: 'Lancer',
      customTimerPlaceholder: 'Nom (ex. Riz)...',
      habitReminders: "Rappels d'Habitude",
      enableNotifications: 'Activer Alertes',
      exportCalendar: 'Exporter .ICS',
      batchLeftovers: 'Batch Cooking & Restes',
      categorySpend: 'Dépenses par Rayon',
      wasteTips: 'Astuces Anti-Gaspi',
      noTasksYet: 'Ajoutez des repas cette semaine pour générer votre guide de préparation.',
    },
    modals: {
      addTo: 'Ajouter à',
      bestFor: 'Idéal pour',
      favorites: 'Favorites',
      allRecipes: 'Toutes les Recettes',
      servings: 'Portions :',
      markLeftover: 'Marquer comme reste',
      searchPlaceholder: 'Chercher recettes ou tags...',
      noMatches: 'Aucune recette trouvée. Essayez Toutes les Recettes.',
      assign: 'Assigner',
      ingredients: 'Ingrédients',
      instructions: 'Préparation',
      chefsTechnique: 'Astuce du Chef',
      smartSwaps: 'Substitutions & Variantes',
      batchStorage: 'Conservation & Réchauffage',
      scheduleMeal: 'Planifier :',
      addToPlan: 'Ajouter au Plan',
      addedToCalendar: 'Ajouté au Calendrier',
      close: 'Fermer',
      pasteRecipeText: 'Coller le Texte de Recette',
      pasteStep1: 'Copiez le texte depuis un site',
      pasteStep2: 'Collez-le ci-dessous',
      pasteStep3: 'Remplissage automatique',
      loadSample: 'Charger Exemple',
      extractRecipe: 'Extraire Recette',
      saveRecipe: 'Enregistrer',
      applyTemplate: 'Appliquer Modèle',
      mealTemplatesTitle: 'Modèles Hebdomadaires',
    },
    ai: {
      assistantTitle: 'Maloxie AI',
      launcherSub: 'Plans & conseils',
      newChat: 'Nouveau chat',
      placeholder: 'Demandez à Maloxie AI de planifier ou ajuster votre semaine...',
      quickPrompts: [
        'Analyser ma semaine',
        'Semaine riche en protéines',
        'Remplir les créneaux vides',
        'Plan express 20 minutes',
        'Semaine végétarienne',
      ],
    },
    guide: {
      toggleLabel: 'Guide Visuel',
      hideLabel: 'Masquer Guide',
      sectionTitle: 'Utiliser Maloxie en 4 Étapes Visuelles',
      sectionSubtitle: 'Cliquez sur une carte ci-dessous pour accéder directement à l’outil',
      step1Title: '01 · Planifier la Semaine',
      step1Desc: 'Cliquez + Assigner un repas ou glissez des recettes dans Petit-déj, Déjeuner et Dîner.',
      step2Title: '02 · Coller une Recette',
      step2Desc: 'Copiez le texte depuis un site ou vos notes, collez-le et remplissez la fiche automatiquement.',
      step3Title: '03 · Courses par Rayon',
      step3Desc: 'Vos repas génèrent la liste triée par rayon ; cochez ce qui est déjà au placard.',
      step4Title: '04 · Prépa & Minuteurs',
      step4Desc: 'Suivez la checklist du dimanche, lancez des minuteurs et reportez les restes au lendemain.',
    },
  },
};
