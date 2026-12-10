import React, { useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  CornerDownRight,
  GripVertical,
  LayoutGrid,
  Calendar,
  Sparkles,
  PanelRightOpen,
  PanelRightClose,
  Heart,
  StickyNote,
  RefreshCw,
} from 'lucide-react';
import {
  DayPlan,
  MealSlotType,
  NutritionTargets,
  PlannedMealEntry,
  Recipe,
} from '../types/mealPlanner';
import {
  formatShortDayHeader,
  formatWeekRangeLabel,
  addDaysISO,
} from '../utils/dateUtils';
import { computeDayMacros, MEAL_SLOT_LABELS } from '../utils/groceryUtils';
import { getRecipeCarouselSrc } from '../utils/recipeCardDataUri';
import { BubbleButton } from './BubbleControls';
import { useTranslation } from '../i18n/LanguageContext';
import AnimatedContent from '../../components/AnimatedContent';
import Masonry, { type MasonryItem } from '../../components/Masonry';

interface CalendarViewProps {
  weeksDates: string[][];
  activeWeekIndex: number;
  onSelectWeek: (idx: number) => void;
  planningHorizonWeeks: number;
  onChangeHorizon: (weeks: number) => void;
  daysMap: Record<string, DayPlan>;
  recipes: Recipe[];
  recipesMap: Record<string, Recipe>;
  favoriteIds: Set<string>;
  targets: NutritionTargets;
  onOpenAssignModal: (date: string, slot: MealSlotType) => void;
  onAssignMeal: (
    date: string,
    slot: MealSlotType,
    recipeId: string,
    servings: number,
    isLeftover?: boolean,
    leftoverFromDate?: string
  ) => void;
  onMoveMeal: (
    fromDate: string,
    fromSlot: MealSlotType,
    instanceId: string,
    toDate: string,
    toSlot: MealSlotType
  ) => void;
  onRemoveMeal: (date: string, slot: MealSlotType, instanceId: string) => void;
  onUpdateServings: (date: string, slot: MealSlotType, instanceId: string, delta: number) => void;
  onToggleLeftover: (date: string, slot: MealSlotType, instanceId: string) => void;
  onUpdateNote: (date: string, note: string) => void;
  onOpenRecipeDetail: (recipe: Recipe) => void;
  onOpenTemplates: () => void;
  onClearWeek: (weekDates: string[]) => void;
}

const SLOTS: MealSlotType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  weeksDates,
  activeWeekIndex,
  onSelectWeek,
  planningHorizonWeeks,
  onChangeHorizon,
  daysMap,
  recipes,
  recipesMap,
  favoriteIds,
  targets,
  onOpenAssignModal,
  onAssignMeal,
  onMoveMeal,
  onRemoveMeal,
  onUpdateServings,
  onToggleLeftover,
  onUpdateNote,
  onOpenRecipeDetail,
  onOpenTemplates,
  onClearWeek,
}) => {
  const { t, intlLocale } = useTranslation();
  const [viewMode, setViewMode] = useState<'week' | 'multi'>('week');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerFilter, setDrawerFilter] = useState<'all' | 'favorites' | 'quick'>('all');
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  const currentWeekDates = weeksDates[activeWeekIndex] || weeksDates[0] || [];

  const countMealsInDates = (dates: string[]) => {
    let count = 0;
    for (const date of dates) {
      const day = daysMap[date];
      if (!day) continue;
      for (const slot of SLOTS) {
        count += day.slots[slot]?.length || 0;
      }
    }
    return count;
  };

  const activeWeekMealCount = countMealsInDates(currentWeekDates);
  const totalPlannedMeals = weeksDates.reduce(
    (sum, weekDates) => sum + countMealsInDates(weekDates),
    0
  );
  const showEmptyCalendarGuide =
    viewMode === 'week' ? activeWeekMealCount === 0 : totalPlannedMeals === 0;

  const drawerRecipes = recipes.filter((r) => {
    if (drawerFilter === 'favorites') return favoriteIds.has(r.id);
    if (drawerFilter === 'quick') return r.prepTimeMinutes + r.cookTimeMinutes <= 22;
    return true;
  });

  const weekMasonryItems: MasonryItem[] = React.useMemo(() => {
    const seen = new Set<string>();
    const unique: Recipe[] = [];
    for (const date of currentWeekDates) {
      const day = daysMap[date];
      if (!day) continue;
      for (const slot of SLOTS) {
        for (const entry of day.slots[slot]) {
          if (seen.has(entry.recipeId)) continue;
          const rec = recipesMap[entry.recipeId];
          if (rec) {
            seen.add(entry.recipeId);
            unique.push(rec);
          }
        }
      }
    }
    const heights = [460, 580, 500, 620, 480];
    return unique.map((r, idx) => ({
      id: r.id,
      img: getRecipeCarouselSrc(r),
      alt: r.title,
      title: r.title,
      description: `${r.macrosPerServing.calories} kcal · ${r.macrosPerServing.protein}g P · ${
        r.prepTimeMinutes + r.cookTimeMinutes
      }m`,
      width: 640,
      height: heights[idx % heights.length],
    }));
  }, [currentWeekDates, daysMap, recipesMap]);

  const handleDragStartRecipe = (e: React.DragEvent, recipeId: string) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ kind: 'recipe', recipeId })
    );
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragStartEntry = (
    e: React.DragEvent,
    fromDate: string,
    fromSlot: MealSlotType,
    instanceId: string
  ) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ kind: 'entry', fromDate, fromSlot, instanceId })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnCell = (e: React.DragEvent, toDate: string, toSlot: MealSlotType) => {
    e.preventDefault();
    setDragOverKey(null);
    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;
    try {
      const payload = JSON.parse(raw);
      if (payload.kind === 'recipe' && payload.recipeId) {
        onAssignMeal(toDate, toSlot, payload.recipeId, 1, false);
      } else if (payload.kind === 'entry') {
        if (payload.fromDate === toDate && payload.fromSlot === toSlot) return;
        onMoveMeal(payload.fromDate, payload.fromSlot, payload.instanceId, toDate, toSlot);
      }
    } catch {
      // Ignore malformed drag payload
    }
  };

  const sendLeftoverToTomorrow = (
    sourceDate: string,
    sourceSlot: MealSlotType,
    entry: PlannedMealEntry
  ) => {
    const nextDate = addDaysISO(sourceDate, 1);
    const targetSlot: MealSlotType =
      sourceSlot === 'dinner' ? 'lunch' : sourceSlot;
    onAssignMeal(nextDate, targetSlot, entry.recipeId, 1, true, sourceDate);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar: Horizon, Week Tabs, View Switcher, Templates */}
      <div className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-[#EAE4E0]/75 rounded-2xl flex-wrap">
            {weeksDates.map((dates, idx) => (
              <BubbleButton
                key={idx}
                variant={viewMode === 'week' && activeWeekIndex === idx ? 'dark' : 'default'}
                size="sm"
                onClick={() => {
                  onSelectWeek(idx);
                  setViewMode('week');
                }}
              >
                {t.calendar.wkShort} {idx + 1} · {formatWeekRangeLabel(dates, intlLocale)}
              </BubbleButton>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#4A483A]">
            <span>{t.calendar.planAhead}</span>
            <select
              aria-label="Planning horizon weeks"
              value={planningHorizonWeeks}
              onChange={(e) => onChangeHorizon(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs font-medium text-[#2E2D24] bg-[#FAF8F6] border border-[#D9D0CB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A6754]"
            >
              <option value={1}>1 {t.calendar.weekUnitSingle}</option>
              <option value={2}>2 {t.calendar.weekUnitPlural}</option>
              <option value={3}>3 {t.calendar.weekUnitPlural}</option>
              <option value={4}>4 {t.calendar.weekUnitPlural}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-[#EAE4E0]/75 rounded-full">
            <BubbleButton
              variant={viewMode === 'week' ? 'dark' : 'default'}
              size="sm"
              onClick={() => setViewMode('week')}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{t.calendar.weekDetail}</span>
            </BubbleButton>
            <BubbleButton
              variant={viewMode === 'multi' ? 'dark' : 'default'}
              size="sm"
              onClick={() => setViewMode('multi')}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t.calendar.allWeeks} ({planningHorizonWeeks})</span>
            </BubbleButton>
          </div>

          <BubbleButton
            variant="terracotta"
            size="sm"
            onClick={onOpenTemplates}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.calendar.mealTemplates}</span>
          </BubbleButton>

          {viewMode === 'week' && activeWeekMealCount > 0 && (
            <BubbleButton
              variant="danger"
              size="sm"
              onClick={() => onClearWeek(currentWeekDates)}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.calendar.clearWeek}</span>
            </BubbleButton>
          )}

          {viewMode === 'week' && (
            <BubbleButton
              variant="default"
              size="sm"
              onClick={() => setDrawerOpen((o) => !o)}
              className="hidden 2xl:inline-flex"
            >
              {drawerOpen ? (
                <PanelRightClose className="w-3.5 h-3.5" />
              ) : (
                <PanelRightOpen className="w-3.5 h-3.5" />
              )}
              <span>{t.calendar.dragTray}</span>
            </BubbleButton>
          )}
        </div>
      </div>

      {/* Empty Calendar Prompt + Miniature Visual Example Picture */}
      {showEmptyCalendarGuide && (
        <section
          aria-label="How to build your meal calendar"
          className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-3 max-w-xl">
            <p className="text-xs font-medium text-[#9E5236]">
              {t.calendar.blankPromptKicker}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#2E2D24]">
              {t.calendar.blankPromptTitle}
            </h2>
            <p className="text-sm text-[#4A483A] leading-relaxed">
              {t.calendar.blankPromptDesc}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {currentWeekDates[0] && (
                <BubbleButton
                  variant="terracotta"
                  size="sm"
                  onClick={() => onOpenAssignModal(currentWeekDates[0], 'breakfast')}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.calendar.addFirstMeal}</span>
                </BubbleButton>
              )}
              <BubbleButton
                variant="default"
                size="sm"
                onClick={onOpenTemplates}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.calendar.browseTemplates}</span>
              </BubbleButton>
            </div>
          </div>

          <figure className="shrink-0 w-full max-w-[360px]">
            <div className="rounded-xl border border-[#D9D0CB] bg-[#FAF8F6] overflow-hidden shadow-sm">
              <svg
                viewBox="0 0 360 212"
                role="img"
                aria-label="Small example picture showing a filled weekly meal calendar with breakfast, lunch, dinner cards, leftover tags, and daily calorie bars"
                className="w-full h-auto block"
              >
                <rect width="360" height="212" fill="#FAF8F6" />

                {/* Top Example Strip */}
                <rect width="360" height="26" fill="#F3EFEC" />
                <line x1="0" y1="26" x2="360" y2="26" stroke="#D9D0CB" strokeWidth="1" />
                <text
                  x="12"
                  y="17"
                  fill="#2E2D24"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  Example Week
                </text>
                <text
                  x="348"
                  y="17"
                  textAnchor="end"
                  fill="#6A6754"
                  fontSize="9"
                  fontFamily="ui-monospace, monospace"
                >
                  1,840 kcal / day avg
                </text>

                {/* Day Column 1: Mon */}
                <g transform="translate(10, 34)">
                  <rect width="108" height="168" rx="7" fill="#FFFFFF" stroke="#D9D0CB" strokeWidth="1" />
                  <rect width="108" height="32" rx="7" fill="#F3EFEC" />
                  <rect y="24" width="108" height="8" fill="#F3EFEC" />
                  <text x="8" y="14" fill="#2E2D24" fontSize="9" fontWeight="700" fontFamily="system-ui, sans-serif">
                    Mon 1
                  </text>
                  <text x="100" y="14" textAnchor="end" fill="#4A483A" fontSize="8" fontFamily="ui-monospace, monospace">
                    1,640 kcal
                  </text>
                  <rect x="8" y="20" width="92" height="4" rx="2" fill="#EAE4E0" />
                  <rect x="8" y="20" width="72" height="4" rx="2" fill="#6A6754" />

                  <text x="8" y="44" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Breakfast
                  </text>
                  <rect x="7" y="48" width="94" height="30" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="61" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Berry Almond Oats
                  </text>
                  <text x="13" y="72" fill="#6A6754" fontSize="7.5" fontFamily="ui-monospace, monospace">
                    410 kcal · 1x
                  </text>

                  <text x="8" y="91" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Lunch
                  </text>
                  <rect x="7" y="95" width="94" height="30" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="108" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Lemon Herb Chicken
                  </text>
                  <text x="13" y="119" fill="#6A6754" fontSize="7.5" fontFamily="ui-monospace, monospace">
                    540 kcal · 1x
                  </text>

                  <text x="8" y="138" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Dinner
                  </text>
                  <rect x="7" y="142" width="94" height="22" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="156" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Miso Salmon Bowl
                  </text>
                </g>

                {/* Day Column 2: Tue */}
                <g transform="translate(126, 34)">
                  <rect width="108" height="168" rx="7" fill="#FFFFFF" stroke="#D9D0CB" strokeWidth="1" />
                  <rect width="108" height="32" rx="7" fill="#F3EFEC" />
                  <rect y="24" width="108" height="8" fill="#F3EFEC" />
                  <text x="8" y="14" fill="#2E2D24" fontSize="9" fontWeight="700" fontFamily="system-ui, sans-serif">
                    Tue 2
                  </text>
                  <text x="100" y="14" textAnchor="end" fill="#4A483A" fontSize="8" fontFamily="ui-monospace, monospace">
                    1,890 kcal
                  </text>
                  <rect x="8" y="20" width="92" height="4" rx="2" fill="#EAE4E0" />
                  <rect x="8" y="20" width="80" height="4" rx="2" fill="#6A6754" />

                  <text x="8" y="44" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Breakfast
                  </text>
                  <rect x="7" y="48" width="94" height="30" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="61" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Greek Yogurt Parfait
                  </text>
                  <text x="13" y="72" fill="#6A6754" fontSize="7.5" fontFamily="ui-monospace, monospace">
                    380 kcal · 1x
                  </text>

                  <text x="8" y="91" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Lunch
                  </text>
                  <rect x="7" y="95" width="94" height="30" rx="5" fill="#F7ECE6" stroke="#B86B4B" strokeOpacity="0.6" />
                  <text x="13" y="108" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Miso Salmon Bowl
                  </text>
                  <text x="13" y="119" fill="#9E5236" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Leftover · No cook
                  </text>

                  <text x="8" y="138" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Dinner
                  </text>
                  <rect x="7" y="142" width="94" height="22" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="156" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Coconut Lentil Dal
                  </text>
                </g>

                {/* Day Column 3: Wed */}
                <g transform="translate(242, 34)">
                  <rect width="108" height="168" rx="7" fill="#FFFFFF" stroke="#D9D0CB" strokeWidth="1" />
                  <rect width="108" height="32" rx="7" fill="#F3EFEC" />
                  <rect y="24" width="108" height="8" fill="#F3EFEC" />
                  <text x="8" y="14" fill="#2E2D24" fontSize="9" fontWeight="700" fontFamily="system-ui, sans-serif">
                    Wed 3
                  </text>
                  <text x="100" y="14" textAnchor="end" fill="#4A483A" fontSize="8" fontFamily="ui-monospace, monospace">
                    1,760 kcal
                  </text>
                  <rect x="8" y="20" width="92" height="4" rx="2" fill="#EAE4E0" />
                  <rect x="8" y="20" width="76" height="4" rx="2" fill="#6A6754" />

                  <text x="8" y="44" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Breakfast
                  </text>
                  <rect x="7" y="48" width="94" height="30" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="61" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Avocado Egg Toast
                  </text>
                  <text x="13" y="72" fill="#6A6754" fontSize="7.5" fontFamily="ui-monospace, monospace">
                    430 kcal · 1x
                  </text>

                  <text x="8" y="91" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Lunch
                  </text>
                  <rect x="7" y="95" width="94" height="30" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="108" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Turkey Pesto Wrap
                  </text>
                  <text x="13" y="119" fill="#6A6754" fontSize="7.5" fontFamily="ui-monospace, monospace">
                    510 kcal · 1x
                  </text>

                  <text x="8" y="138" fill="#6A6754" fontSize="7.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Dinner
                  </text>
                  <rect x="7" y="142" width="94" height="22" rx="5" fill="#F3EFEC" stroke="#D9D0CB" />
                  <text x="13" y="156" fill="#2E2D24" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
                    Herb Skillet Chicken
                  </text>
                </g>
              </svg>
            </div>
            <figcaption className="mt-1.5 text-[11px] text-[#6A6754] text-center">
              Example preview: how your calendar looks once meals are planned
            </figcaption>
          </figure>
        </section>
      )}

      {/* Main Content: Either Single-Week Detail Grid (+ Drag Tray) OR Multi-Week Matrix */}
      {viewMode === 'multi' ? (
        <AnimatedContent
          distance={20}
          direction="vertical"
          duration={0.35}
          ease="power3.out"
          blur={0}
          stagger={0.03}
          trigger="mount"
          className="space-y-6"
        >
          {weeksDates.map((weekDates, wIdx) => (
            <div key={wIdx} className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#2E2D24]">
                    {t.nav.weekOf} {wIdx + 1} · {formatWeekRangeLabel(weekDates, intlLocale)}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <BubbleButton
                    variant="danger"
                    size="xs"
                    onClick={() => onClearWeek(weekDates)}
                  >
                    {t.calendar.clearWeek}
                  </BubbleButton>
                  <BubbleButton
                    variant="sage"
                    size="xs"
                    onClick={() => {
                      onSelectWeek(wIdx);
                      setViewMode('week');
                    }}
                  >
                    {t.calendar.weekDetail} {wIdx + 1}
                  </BubbleButton>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 divide-y lg:divide-y-0 lg:divide-x divide-[#D9D0CB]">
                {weekDates.map((date) => {
                  const { weekday, dayNum, monthShort } = formatShortDayHeader(date, intlLocale);
                  const day = daysMap[date];
                  const macros = computeDayMacros(day, recipesMap);
                  return (
                    <div key={date} className="p-3 space-y-2.5 flex flex-col justify-between min-h-[190px]">
                      <div>
                        <div className="flex items-baseline justify-between border-b border-[#D9D0CB] pb-1.5 mb-2">
                          <span className="text-xs font-semibold text-[#2E2D24]">
                            {weekday} {monthShort} {dayNum}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-[#6A6754]">
                            {macros.calories} kcal
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {SLOTS.map((slot) => {
                            const entries = day?.slots[slot] || [];
                            if (entries.length === 0) {
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => onOpenAssignModal(date, slot)}
                                  className="w-full text-left text-[11px] text-[#908B6F] hover:text-[#6A6754] py-0.5 truncate"
                                >
                                  + {t.slots[slot]}
                                </button>
                              );
                            }
                            return entries.map((entry) => {
                              const rec = recipesMap[entry.recipeId];
                              if (!rec) return null;
                              return (
                                <div
                                  key={entry.instanceId}
                                  className="text-[11px] leading-snug text-[#4A483A] flex items-start justify-between gap-1 group"
                                >
                                  <button
                                    type="button"
                                    onClick={() => onOpenRecipeDetail(rec)}
                                    className="text-left hover:text-[#6A6754] truncate flex-1"
                                  >
                                    <span className="text-[#908B6F] mr-1">
                                      {t.slots[slot][0]}:
                                    </span>
                                    {entry.isLeftover && (
                                      <span className="text-[#9E5236] font-semibold mr-1">
                                        [{t.calendar.leftover}]
                                      </span>
                                    )}
                                    {rec.title}
                                  </button>
                                </div>
                              );
                            });
                          })}
                        </div>
                      </div>
                      {day?.note && (
                        <div className="text-[11px] text-[#6A6754] pt-1.5 border-t border-dashed border-[#D9D0CB] truncate">
                          {day.note}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </AnimatedContent>
      ) : (
        <div className="flex flex-col 2xl:flex-row gap-5 items-start">
          {/* 7-Day Detailed Grid */}
          <div className="flex-1 w-full overflow-x-auto">
            <AnimatedContent
              distance={20}
              direction="vertical"
              duration={0.35}
              ease="power3.out"
              blur={0}
              stagger={0.025}
              trigger="mount"
              className="min-w-[1060px] grid grid-cols-7 gap-3"
            >
              {currentWeekDates.map((date) => {
                const { weekday, dayNum, monthShort } = formatShortDayHeader(date, intlLocale);
                const day = daysMap[date];
                const macros = computeDayMacros(day, recipesMap);
                const calPct = Math.min(100, Math.round((macros.calories / Math.max(1, targets.calories)) * 100));
                const overCal = macros.calories > targets.calories * 1.1;

                return (
                  <div
                    key={date}
                    className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl flex flex-col overflow-hidden"
                  >
                    {/* Day Header & Mini Nutrition Bar */}
                    <div className="p-3 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="whitespace-nowrap">
                          <span className="text-xs font-semibold text-[#2E2D24]">{weekday}</span>
                          <span className="text-xs text-[#6A6754] ml-1.5">
                            {monthShort} {dayNum}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-[11px] font-medium tabular-nums whitespace-nowrap ${
                            overCal ? 'text-[#B43C2E]' : 'text-[#4A483A]'
                          }`}
                        >
                          {macros.calories} kcal
                        </span>
                      </div>

                      <div className="w-full h-1.5 bg-[#EAE4E0] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            overCal ? 'bg-[#B43C2E]' : 'bg-[#6A6754]'
                          }`}
                          style={{ width: `${calPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-[#6A6754]">
                        <span>P {macros.protein}g</span>
                        <span>C {macros.carbs}g</span>
                        <span>F {macros.fat}g</span>
                      </div>
                    </div>

                    {/* 4 Meal Slots */}
                    <div className="flex-1 divide-y divide-[#D9D0CB]">
                      {SLOTS.map((slot) => {
                        const entries = day?.slots[slot] || [];
                        const cellKey = `${date}::${slot}`;
                        const isDragOver = dragOverKey === cellKey;

                        return (
                          <div
                            key={slot}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (dragOverKey !== cellKey) setDragOverKey(cellKey);
                            }}
                            onDragLeave={() => {
                              if (dragOverKey === cellKey) setDragOverKey(null);
                            }}
                            onDrop={(e) => handleDropOnCell(e, date, slot)}
                            className={`p-2.5 min-h-[104px] transition-colors flex flex-col justify-between ${
                              isDragOver ? 'bg-[#EAE4DE]/85' : 'bg-transparent'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[11px] font-medium text-[#6A6754]">
                                  {t.slots[slot]}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onOpenAssignModal(date, slot)}
                                  aria-label={`Add ${t.slots[slot]} on ${date}`}
                                  className="p-0.5 text-[#908B6F] hover:text-[#6A6754] rounded"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {entries.length === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => onOpenAssignModal(date, slot)}
                                  className="w-full py-2.5 border border-dashed border-[#D9D0CB] hover:border-[#6A6754]/60 rounded-full text-[11px] text-[#908B6F] hover:text-[#6A6754] transition-colors"
                                >
                                  + {t.calendar.assignMeal}
                                </button>
                              ) : (
                                <div className="space-y-2">
                                  {entries.map((entry) => {
                                    const recipe = recipesMap[entry.recipeId];
                                    if (!recipe) return null;
                                    const slotCals = Math.round(
                                      recipe.macrosPerServing.calories * entry.servings
                                    );

                                    return (
                                      <div
                                        key={entry.instanceId}
                                        draggable
                                        onDragStart={(e) =>
                                          handleDragStartEntry(e, date, slot, entry.instanceId)
                                        }
                                        className={`p-2 rounded-lg border text-xs group transition-colors ${
                                          entry.isLeftover
                                            ? 'bg-[#F7ECE6] border-[#B86B4B]/45'
                                            : 'bg-[#F3EFEC] border-[#D9D0CB] hover:border-[#908B6F]'
                                        }`}
                                      >
                                        <div className="flex items-start gap-1">
                                          <GripVertical className="w-3 h-3 text-[#908B6F] mt-0.5 shrink-0 cursor-grab" />
                                          <button
                                            type="button"
                                            onClick={() => onOpenRecipeDetail(recipe)}
                                            className="text-left font-medium text-[#2E2D24] hover:text-[#6A6754] leading-snug flex-1 line-clamp-2"
                                          >
                                            {recipe.title}
                                          </button>
                                        </div>

                                        {entry.isLeftover && (
                                          <div className="mt-1 text-[10px] font-medium text-[#9E5236] flex items-center gap-1">
                                            <RefreshCw className="w-2.5 h-2.5" />
                                            <span>{t.calendar.leftover}</span>
                                          </div>
                                        )}

                                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#6A6754] font-mono tabular-nums">
                                          <span>
                                            {slotCals} kcal · {entry.servings}x
                                          </span>

                                          <div className="flex items-center gap-0.5">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onUpdateServings(date, slot, entry.instanceId, -1)
                                              }
                                              title="Decrease servings"
                                              className="p-0.5 hover:text-[#2E2D24]"
                                            >
                                              <Minus className="w-2.5 h-2.5" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onUpdateServings(date, slot, entry.instanceId, 1)
                                              }
                                              title="Increase servings"
                                              className="p-0.5 hover:text-[#2E2D24]"
                                            >
                                              <Plus className="w-2.5 h-2.5" />
                                            </button>
                                          </div>
                                        </div>

                                        <div className="mt-1.5 pt-1.5 border-t border-[#D9D0CB]/60 flex items-center justify-between gap-1 text-[10px]">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onToggleLeftover(date, slot, entry.instanceId)
                                            }
                                            className="text-[#4A483A] hover:text-[#2E2D24] truncate"
                                          >
                                            {t.calendar.leftover}
                                          </button>

                                          <div className="flex items-center gap-1 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                sendLeftoverToTomorrow(date, slot, entry)
                                              }
                                              title={t.calendar.copyLeftover}
                                              className="p-0.5 text-[#6A6754] hover:text-[#2E2D24]"
                                            >
                                              <CornerDownRight className="w-3 h-3" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onRemoveMeal(date, slot, entry.instanceId)
                                              }
                                              title="Remove meal"
                                              className="p-0.5 text-[#6A6754] hover:text-[#B43C2E]"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Daily Note Input */}
                    <div className="p-2.5 border-t border-[#D9D0CB]/80 bg-[#F3EFEC]/70">
                      <div className="flex items-start gap-1.5">
                        <StickyNote className="w-3.5 h-3.5 text-[#908B6F] mt-1 shrink-0" />
                        <textarea
                          rows={2}
                          value={day?.note || ''}
                          onChange={(e) => onUpdateNote(date, e.target.value)}
                          placeholder={t.calendar.dailyNotesPlaceholder}
                          className="w-full text-[11px] text-[#4A483A] placeholder:text-[#908B6F] bg-transparent resize-none focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </AnimatedContent>
          </div>

          {/* Quick-Assign Drag Tray */}
          {drawerOpen && (
            <aside className="w-full 2xl:w-[270px] shrink-0 bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
              <div className="p-3.5 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[#2E2D24]">
                    {t.calendar.quickRecipes}
                  </h3>
                  <span className="text-[11px] text-[#6A6754]">{t.calendar.dragHint}</span>
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#EAE4E0]/75 rounded-full">
                  {(['all', 'favorites', 'quick'] as const).map((f) => (
                    <BubbleButton
                      key={f}
                      variant={drawerFilter === f ? 'dark' : 'default'}
                      size="xs"
                      onClick={() => setDrawerFilter(f)}
                      className="flex-1"
                    >
                      {f === 'all' ? t.calendar.allFilter : f === 'favorites' ? t.calendar.favoritesFilter : '≤ 20m'}
                    </BubbleButton>
                  ))}
                </div>
              </div>

              <div className="max-h-[620px] overflow-y-auto divide-y divide-[#D9D0CB]">
                {drawerRecipes.map((recipe) => (
                  <div
                    key={recipe.id}
                    draggable
                    onDragStart={(e) => handleDragStartRecipe(e, recipe.id)}
                    className="p-3 hover:bg-[#F3EFEC] cursor-grab active:cursor-grabbing flex items-start gap-2 transition-colors"
                  >
                    <GripVertical className="w-3.5 h-3.5 text-[#908B6F] mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenRecipeDetail(recipe)}
                          className="text-xs font-medium text-[#2E2D24] hover:text-[#6A6754] truncate text-left"
                        >
                          {recipe.title}
                        </button>
                        {favoriteIds.has(recipe.id) && (
                          <Heart className="w-3 h-3 text-[#B43C2E] fill-[#B43C2E] shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-[#6A6754] mt-0.5 font-mono tabular-nums">
                        {recipe.macrosPerServing.calories} kcal · {recipe.macrosPerServing.protein}g P ·{' '}
                        {recipe.prepTimeMinutes + recipe.cookTimeMinutes}m
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      )}

      {/* Active Week Visual Menu Moodboard */}
      {weekMasonryItems.length > 0 && (
        <section className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#2E2D24]">
                {t.calendar.weeklyMealsGallery} ({weekMasonryItems.length})
              </h2>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <Masonry
              items={weekMasonryItems}
              columns="auto"
              columnWidth={210}
              gap={12}
              radius={12}
              animateFrom="bottom"
              blurToFocus={false}
              hoverEffect="zoom"
              focusOnHover
              captions="always"
              draggable
              lightbox={false}
              onItemClick={(item) => {
                const rec = recipesMap[String(item.id)];
                if (rec) onOpenRecipeDetail(rec);
              }}
            />
          </div>
        </section>
      )}
    </div>
  );
};
