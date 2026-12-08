import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  CalendarPlus,
  Check,
  ChefHat,
  Layers,
  Leaf,
  DollarSign,
  CornerDownRight,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react';
import { DayPlan, MealSlotType, PricingConfig, Recipe } from '../types/mealPlanner';
import {
  generateGroceryList,
  generateSundayPrepTasks,
  generateWasteReductionTips,
  GROCERY_CATEGORY_ORDER,
} from '../utils/groceryUtils';
import { formatCurrency } from '../utils/currencyUtils';
import { addDaysISO, formatWeekRangeLabel } from '../utils/dateUtils';
import { getRecipeCarouselSrc } from '../utils/recipeCardDataUri';
import {
  formatTimerClock,
  type HabitReminder,
  type KitchenTimer,
} from '../utils/notifications';
import { BubbleButton } from './BubbleControls';
import AnimatedContent from '../../components/AnimatedContent';
import Masonry, { type MasonryItem } from '../../components/Masonry';

interface PrepGuideViewProps {
  weeksDates: string[][];
  activeWeekIndex: number;
  onSelectWeek: (idx: number) => void;
  daysMap: Record<string, DayPlan>;
  recipes: Recipe[];
  recipesMap: Record<string, Recipe>;
  householdMultiplier: number;
  weeklyBudget: number;
  pricing: PricingConfig;
  completedPrepTaskIds: Set<string>;
  onTogglePrepTask: (id: string) => void;
  onAssignBatchWithLeftover: (
    cookDate: string,
    slot: MealSlotType,
    recipeId: string,
    leftoverDate: string
  ) => void;
  timers: KitchenTimer[];
  onStartTimer: (label: string, minutes: number) => void;
  onToggleTimer: (id: string) => void;
  onResetTimer: (id: string) => void;
  onDeleteTimer: (id: string) => void;
  onAddTimerMinutes: (id: string, deltaMinutes: number) => void;
  habitReminders: HabitReminder[];
  notificationPermission: NotificationPermission | 'unsupported';
  pushBackendAvailable?: boolean;
  pushSupported: boolean;
  pushSubscribed: boolean;
  pushBusy: boolean;
  onRequestNotifications: () => void;
  onDisablePush: () => void;
  onSendTestNotification: () => void;
  onExportCalendar?: () => void;
  onToggleReminder: (id: string) => void;
  onUpdateReminderTime: (id: string, time: string) => void;
}

export const PrepGuideView: React.FC<PrepGuideViewProps> = ({
  weeksDates,
  activeWeekIndex,
  onSelectWeek,
  daysMap,
  recipes,
  recipesMap,
  householdMultiplier,
  weeklyBudget,
  pricing,
  completedPrepTaskIds,
  onTogglePrepTask,
  onAssignBatchWithLeftover,
  timers,
  onStartTimer,
  onToggleTimer,
  onResetTimer,
  onDeleteTimer,
  onAddTimerMinutes,
  habitReminders,
  notificationPermission,
  pushBackendAvailable = false,
  pushSupported,
  pushSubscribed,
  pushBusy,
  onRequestNotifications,
  onDisablePush,
  onSendTestNotification,
  onExportCalendar,
  onToggleReminder,
  onUpdateReminderTime,
}) => {
  const [customTimerLabel, setCustomTimerLabel] = useState('');
  const [customTimerMins, setCustomTimerMins] = useState('15');
  const weekDates = weeksDates[activeWeekIndex] || weeksDates[0] || [];

  const prepTasks = useMemo(
    () => generateSundayPrepTasks(weekDates, daysMap, recipesMap),
    [weekDates, daysMap, recipesMap]
  );

  const wasteTips = useMemo(
    () => generateWasteReductionTips(weekDates, daysMap, recipesMap),
    [weekDates, daysMap, recipesMap]
  );

  const groceryItems = useMemo(
    () =>
      generateGroceryList(weekDates, daysMap, recipesMap, householdMultiplier, [], pricing),
    [weekDates, daysMap, recipesMap, householdMultiplier, pricing]
  );

  const categorySpend = useMemo(() => {
    const map = new Map<string, number>();
    for (const cat of GROCERY_CATEGORY_ORDER) map.set(cat, 0);
    for (const item of groceryItems) {
      map.set(item.category, (map.get(item.category) || 0) + item.estimatedPrice);
    }
    return Array.from(map.entries()).filter(([, val]) => val > 0);
  }, [groceryItems]);

  const totalWeekSpend = useMemo(
    () => groceryItems.reduce((s, i) => s + i.estimatedPrice, 0),
    [groceryItems]
  );

  const totalMealsPlanned = useMemo(() => {
    let count = 0;
    for (const d of weekDates) {
      const day = daysMap[d];
      if (!day) continue;
      count +=
        day.slots.breakfast.length +
        day.slots.lunch.length +
        day.slots.dinner.length +
        day.slots.snacks.length;
    }
    return count;
  }, [weekDates, daysMap]);

  const batchSuggestions = useMemo(() => {
    return recipes
      .filter((r) => r.dietaryTags.includes('Batch Friendly') || (r.storageDays || 0) >= 3)
      .slice(0, 4);
  }, [recipes]);

  const prepMasonryItems: MasonryItem[] = useMemo(() => {
    const heights = [480, 580, 520, 620, 460, 540];
    return recipes
      .filter((r) => r.dietaryTags.includes('Batch Friendly') || (r.storageDays || 0) >= 3)
      .slice(0, 8)
      .map((r, idx) => ({
        id: r.id,
        img: getRecipeCarouselSrc(r),
        alt: r.title,
        title: r.title,
        description: `Keeps ${r.storageDays || 4}d · ${r.macrosPerServing.calories} kcal · ${
          r.macrosPerServing.protein
        }g P`,
        width: 640,
        height: heights[idx % heights.length],
      }));
  }, [recipes]);

  const totalPrepMins = prepTasks.reduce((s, t) => s + t.estimatedMinutes, 0);
  const completedCount = prepTasks.filter((t) => completedPrepTaskIds.has(t.id)).length;

  return (
    <div className="space-y-6">
      {/* Week Header */}
      <div className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#EAE4E0]/75 rounded-full overflow-x-auto">
          {weeksDates.map((dates, idx) => (
            <BubbleButton
              key={idx}
              variant={activeWeekIndex === idx ? 'dark' : 'default'}
              size="sm"
              onClick={() => onSelectWeek(idx)}
            >
              Week {idx + 1} · {formatWeekRangeLabel(dates)}
            </BubbleButton>
          ))}
        </div>

        <div className="text-xs font-mono tabular-nums text-[#4A483A] flex items-center gap-4">
          <span>
            Sunday Prep: <strong className="text-[#2E2D24]">{totalPrepMins} min</strong>
          </span>
          <span>
            Est. Cost/Meal:{' '}
            <strong className="text-[#14532D]">
              {formatCurrency(
                totalMealsPlanned > 0 ? totalWeekSpend / totalMealsPlanned : 0,
                pricing.currencyCode
              )}
            </strong>
          </span>
        </div>
      </div>

      {/* Timers & Habit Notifications Studio */}
      <section
        aria-label="Prep timers and habit reminders"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Kitchen & Prep Timers */}
        <div className="lg:col-span-6 bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Timer className="w-4 h-4 text-[#B86B4B]" />
              <div>
                <h2 className="text-sm font-semibold text-[#2E2D24]">
                  Cooking &amp; Prep Timers
                </h2>
                <p className="text-xs text-[#6A6754]">
                  Countdown runs across tabs and alerts you when finished
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {[5, 15, 25, 45].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onStartTimer(`${mins}m Prep Timer`, mins)}
                  className="px-3 py-1.5 min-h-[34px] rounded-full bg-[#FAF8F6] border border-[#D9D0CB] hover:border-[#6A6754] text-xs font-mono font-medium text-[#2E2D24] transition-colors"
                >
                  +{mins}m
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const mins = Math.max(1, Math.min(240, Number(customTimerMins) || 15));
                const label = customTimerLabel.trim() || `${mins}m Kitchen Timer`;
                onStartTimer(label, mins);
                setCustomTimerLabel('');
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={customTimerLabel}
                onChange={(e) => setCustomTimerLabel(e.target.value)}
                placeholder="Timer label (e.g. Roast broccoli)"
                className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#FAF8F6] border border-[#D9D0CB] rounded-lg text-[#2E2D24] placeholder:text-[#908B6F] focus:outline-none focus:ring-2 focus:ring-[#6A6754]"
              />
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="number"
                  min={1}
                  max={240}
                  step={1}
                  aria-label="Timer minutes"
                  value={customTimerMins}
                  onChange={(e) => setCustomTimerMins(e.target.value)}
                  className="w-20 px-2.5 py-2 text-xs font-mono tabular-nums bg-[#FAF8F6] border border-[#D9D0CB] rounded-lg text-[#2E2D24] focus:outline-none focus:ring-2 focus:ring-[#6A6754]"
                />
                <span className="text-xs text-[#6A6754]">min</span>
                <BubbleButton type="submit" variant="terracotta" size="sm">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Start</span>
                </BubbleButton>
              </div>
            </form>

            {timers.length === 0 ? (
              <p className="text-xs text-[#6A6754] py-2">
                No active timers. Tap a preset above, add a custom timer, or start one directly from any Sunday prep step.
              </p>
            ) : (
              <div className="divide-y divide-[#D9D0CB] border border-[#D9D0CB] rounded-xl bg-[#FAF8F6] overflow-hidden">
                {timers.map((timer) => {
                  const finished = timer.remainingSeconds === 0 && !timer.running;
                  return (
                    <div
                      key={timer.id}
                      className={`px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 ${
                        finished ? 'bg-[#F7ECE6]' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#2E2D24] truncate">
                          {timer.label}
                        </div>
                        <div
                          className={`font-mono text-base font-bold tabular-nums ${
                            finished
                              ? 'text-[#9E5236]'
                              : timer.running
                              ? 'text-[#14532D]'
                              : 'text-[#4A483A]'
                          }`}
                        >
                          {finished ? 'Done · 00:00' : formatTimerClock(timer.remainingSeconds)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAddTimerMinutes(timer.id, 1)}
                          className="px-2 py-1.5 min-h-[34px] rounded-lg border border-[#D9D0CB] text-[11px] font-mono text-[#4A483A] hover:border-[#6A6754]"
                        >
                          +1m
                        </button>
                        <button
                          type="button"
                          aria-label={timer.running ? `Pause ${timer.label}` : `Resume ${timer.label}`}
                          onClick={() => onToggleTimer(timer.id)}
                          className="p-2 min-w-[36px] min-h-[36px] rounded-lg bg-[#3B392D] text-[#FAF8F6] hover:bg-[#2E2D24] flex items-center justify-center"
                        >
                          {timer.running ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={`Reset ${timer.label}`}
                          onClick={() => onResetTimer(timer.id)}
                          className="p-2 min-w-[36px] min-h-[36px] rounded-lg border border-[#D9D0CB] text-[#4A483A] hover:border-[#6A6754] flex items-center justify-center"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${timer.label}`}
                          onClick={() => onDeleteTimer(timer.id)}
                          className="p-2 min-w-[36px] min-h-[36px] rounded-lg border border-[#D9D0CB] text-[#6A6754] hover:text-[#B43C2E] hover:border-[#B43C2E]/40 flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Habit & Meal Reminders */}
        <div className="lg:col-span-6 bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BellRing className="w-4 h-4 text-[#6A6754]" />
              <div>
                <h2 className="text-sm font-semibold text-[#2E2D24]">
                  {pushBackendAvailable
                    ? 'Background Push & Habit Reminders'
                    : 'Browser Alerts & Calendar Reminders'}
                </h2>
                <p className="text-xs text-[#6A6754]">
                  {pushBackendAvailable && pushSubscribed
                    ? 'Background push synced — alerts fire even when the browser is closed'
                    : notificationPermission === 'denied'
                    ? 'Browser alerts blocked — in-app chimes & Calendar (.ics) export remain active'
                    : notificationPermission === 'granted'
                    ? 'Browser alerts active while open · Export (.ics) for phone lock-screen alerts'
                    : notificationPermission === 'unsupported'
                    ? 'Export (.ics) to Apple or Google Calendar for background alerts'
                    : pushBackendAvailable && pushSupported
                    ? 'Enable background Web Push or export reminders to your phone calendar'
                    : 'Enable open-tab alerts or export recurring reminders to Apple / Google Calendar'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onExportCalendar && (
                <BubbleButton
                  variant={pushBackendAvailable ? 'sage' : 'terracotta'}
                  size="xs"
                  onClick={onExportCalendar}
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Add to Calendar (.ics)</span>
                </BubbleButton>
              )}
              {pushBackendAvailable && pushSubscribed ? (
                <BubbleButton
                  variant="default"
                  size="xs"
                  onClick={onDisablePush}
                  disabled={pushBusy}
                >
                  <span>{pushBusy ? '...' : 'Pause Push'}</span>
                </BubbleButton>
              ) : (
                notificationPermission !== 'unsupported' &&
                notificationPermission !== 'granted' && (
                  <BubbleButton
                    variant={pushBackendAvailable ? 'terracotta' : 'sage'}
                    size="xs"
                    onClick={onRequestNotifications}
                    disabled={pushBusy}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>
                      {pushBusy
                        ? 'Enabling...'
                        : pushBackendAvailable
                        ? 'Enable Push'
                        : 'Enable Alerts'}
                    </span>
                  </BubbleButton>
                )
              )}
              <BubbleButton
                variant="default"
                size="xs"
                onClick={onSendTestNotification}
              >
                <span>{pushBackendAvailable && pushSubscribed ? 'Test Push' : 'Test Alert'}</span>
              </BubbleButton>
            </div>
          </div>

          <div className="divide-y divide-[#D9D0CB]">
            {habitReminders.map((reminder) => (
              <div
                key={reminder.id}
                className="px-5 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#2E2D24]">
                    {reminder.title}
                  </div>
                  <div className="text-[11px] text-[#6A6754] truncate">
                    {reminder.cadence === 'sundays' ? 'Every Sunday' : 'Daily'} · {reminder.message}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <input
                    type="time"
                    aria-label={`${reminder.title} time`}
                    value={reminder.time}
                    onChange={(e) => onUpdateReminderTime(reminder.id, e.target.value)}
                    className="px-2 py-1.5 min-h-[34px] text-xs font-mono tabular-nums bg-[#FAF8F6] border border-[#D9D0CB] rounded-lg text-[#2E2D24] focus:outline-none focus:ring-2 focus:ring-[#6A6754]"
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reminder.enabled}
                    aria-label={`Toggle ${reminder.title}`}
                    onClick={() => onToggleReminder(reminder.id)}
                    className={`px-3 py-1.5 min-h-[34px] rounded-full text-xs font-semibold transition-colors ${
                      reminder.enabled
                        ? 'bg-[#6A6754] text-[#FAF8F6]'
                        : 'bg-[#EAE4E0] text-[#4A483A] hover:bg-[#D9D0CB]'
                    }`}
                  >
                    {reminder.enabled ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 py-2.5 bg-[#F3EFEC]/50 border-t border-[#D9D0CB]/80 text-[11px] text-[#6A6754]">
            {pushBackendAvailable
              ? 'On iPhone or iPad, add Maloxie to your Home Screen first so background Web Push stays active when the app is closed.'
              : 'Tap "Add to Calendar (.ics)" to save your turned-on reminders and Sunday prep into Apple or Google Calendar for free lock-screen alerts.'}
          </div>
        </div>
      </section>

      {/* Main Two-Column Studio */}
      <AnimatedContent
        distance={20}
        direction="vertical"
        duration={0.35}
        ease="power3.out"
        blur={0}
        stagger={0.03}
        trigger="mount"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* 1. Sunday Meal Prep Guide */}
        <section className="lg:col-span-7 bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ChefHat className="w-4 h-4 text-[#B86B4B]" />
              <div>
                <h2 className="text-sm font-semibold text-[#2E2D24]">
                  Sunday Meal Prep Guide
                </h2>
                <p className="text-xs text-[#6A6754]">
                  Actionable prep checklist built from Week {activeWeekIndex + 1} meals
                </p>
              </div>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#6A6754] font-semibold">
              {completedCount}/{prepTasks.length} done
            </span>
          </div>

          {prepTasks.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#6A6754]">
              Add meals to Week {activeWeekIndex + 1} on the calendar to generate your Sunday prep timeline.
            </div>
          ) : (
            <div className="divide-y divide-[#D9D0CB]">
              {prepTasks.map((task) => {
                const done = completedPrepTaskIds.has(task.id);
                return (
                  <div
                    key={task.id}
                    className={`px-5 py-4 flex items-start gap-3.5 transition-colors ${
                      done ? 'bg-[#F3EFEC]/70' : 'hover:bg-[#F3EFEC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onTogglePrepTask(task.id)}
                      aria-label={`Toggle prep task ${task.title}`}
                      className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-[#6A6754] border-[#6A6754] text-[#FAF8F6]'
                          : 'bg-[#FAF8F6] border-[#908B6F] hover:border-[#6A6754]'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium ${
                            done ? 'line-through text-[#908B6F]' : 'text-[#2E2D24]'
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[#6A6754] flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3" />
                          {task.estimatedMinutes}m
                        </span>
                      </div>
                      <p className="text-xs text-[#4A483A] leading-relaxed">{task.detail}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <span className="text-[11px] font-medium text-[#9E5236]">
                          Phase: {task.phase}
                        </span>
                        <button
                          type="button"
                          onClick={() => onStartTimer(task.title, task.estimatedMinutes)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4A483A] hover:text-[#2E2D24] underline underline-offset-4"
                        >
                          <Timer className="w-3 h-3 text-[#B86B4B]" />
                          <span>Start {task.estimatedMinutes}m timer</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Budget Breakdown + Waste Reduction */}
        <div className="lg:col-span-5 space-y-6">
          {/* Shopping Budget Tracker */}
          <section className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#6A6754]" />
                <h2 className="text-sm font-semibold text-[#2E2D24]">
                  Weekly Budget Breakdown
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#14532D]">
                {formatCurrency(totalWeekSpend, pricing.currencyCode)} /{' '}
                {formatCurrency(weeklyBudget, pricing.currencyCode, { compact: true })}
              </span>
            </div>

            <div className="p-5 space-y-3">
              {categorySpend.length === 0 ? (
                <p className="text-xs text-[#6A6754]">No grocery spend estimated yet.</p>
              ) : (
                categorySpend.map(([cat, amount]) => {
                  const pct = Math.round((amount / Math.max(1, totalWeekSpend)) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#4A483A] font-medium">{cat}</span>
                        <span className="font-mono tabular-nums text-[#6A6754]">
                          <span className="font-semibold text-[#14532D]">
                            {formatCurrency(amount, pricing.currencyCode)}
                          </span>{' '}
                          ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#EAE4E0] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#6A6754]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Waste Reduction Tips */}
          <section className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#6A6754]" />
              <div>
                <h2 className="text-sm font-semibold text-[#2E2D24]">
                  Smart Waste Reduction Tips
                </h2>
                <p className="text-xs text-[#6A6754]">
                  Storage & cross-use advice for your week&apos;s fresh produce
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#D9D0CB]">
              {wasteTips.length === 0 ? (
                <div className="p-6 text-xs text-[#6A6754]">
                  Add meals to see personalized ingredient storage and zero-waste tips.
                </div>
              ) : (
                wasteTips.map((tip) => (
                  <div key={tip.id} className="px-5 py-3.5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#2E2D24]">{tip.ingredient}</span>
                      <span className="text-[#6A6754] font-mono tabular-nums font-medium">
                        Used in {tip.usedInCount} meal{tip.usedInCount > 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A483A] leading-relaxed">{tip.tip}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </AnimatedContent>

      {/* Batch Cooking Suggestions */}
      <section className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#B86B4B]" />
            <div>
              <h2 className="text-sm font-semibold text-[#2E2D24]">
                Batch Cooking Suggestions
              </h2>
              <p className="text-xs text-[#6A6754]">
                Cook once and auto-assign next-day leftovers to cut weeknight prep in half.
              </p>
            </div>
          </div>
        </div>

        <AnimatedContent
          distance={20}
          direction="vertical"
          duration={0.35}
          ease="power3.out"
          blur={0}
          stagger={0.03}
          trigger="mount"
          className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#D9D0CB]"
        >
          {batchSuggestions.map((recipe, idx) => {
            const cookDay = weekDates[idx % Math.max(1, weekDates.length - 1)] || weekDates[0];
            const leftoverDay = addDaysISO(cookDay, 1);

            return (
              <div key={recipe.id} className="p-5 flex flex-col justify-between gap-4 border-b border-[#D9D0CB] md:border-b-0">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6A6754]">
                    <span>Yields {recipe.servings} servings</span>
                    <span className="font-mono tabular-nums">
                      Keeps {recipe.storageDays || 4} days
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#2E2D24]">
                    {recipe.title}
                  </h3>
                  <p className="text-xs text-[#4A483A] leading-relaxed">
                    {recipe.batchTip || recipe.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#D9D0CB]">
                  <span className="text-xs font-mono tabular-nums text-[#6A6754]">
                    {recipe.macrosPerServing.calories} kcal · {recipe.macrosPerServing.protein}g P
                  </span>
                  <BubbleButton
                    variant="sage"
                    size="sm"
                    onClick={() =>
                      onAssignBatchWithLeftover(cookDay, 'dinner', recipe.id, leftoverDay)
                    }
                  >
                    <CornerDownRight className="w-3.5 h-3.5" />
                    <span>Schedule Cook + Next-Day Leftover</span>
                  </BubbleButton>
                </div>
              </div>
            );
          })}
        </AnimatedContent>
      </section>

      {/* Visual Batch & Sunday Prep Dish Board */}
      {prepMasonryItems.length > 0 && (
        <section className="bg-[#FAF8F6]/88 maloxie-peach-block rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D9D0CB]/80 bg-[#F3EFEC]/70 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-[#6A6754]" />
              <div>
                <h2 className="text-sm font-semibold text-[#2E2D24]">
                  Batch & Prep Visual Board
                </h2>
                <p className="text-xs text-[#6A6754]">
                  Drag to prioritize your prep order or click any dish to inspect in lightbox
                </p>
              </div>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <Masonry
              items={prepMasonryItems}
              columns="auto"
              columnWidth={220}
              gap={12}
              radius={12}
              animateFrom="bottom"
              blurToFocus={false}
              hoverEffect="lift"
              captions="always"
              draggable
              lightbox
            />
          </div>
        </section>
      )}
    </div>
  );
};
