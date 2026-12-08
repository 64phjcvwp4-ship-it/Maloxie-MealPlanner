import { DayPlan, MealTemplate, NutritionTargets, Recipe } from '../types/mealPlanner';
import { addDaysISO } from '../utils/dateUtils';

export const MEAL_TEMPLATES: MealTemplate[] = [
  {
    id: 'fat-loss-cut',
    name: 'Fat Loss Cut (-20% Deficit)',
    tagline: 'High-volume, lean-protein meals hitting ~1,500 kcal & 118g protein',
    focusTag: 'High Protein',
    estimatedWeeklyCost: 95,
    avgDailyCalories: 1502,
    avgDailyProtein: 118,
    days: [
      {
        note: 'High-satiety cut kickoff — lean chicken, shrimp & egg cups',
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        note: 'Leftover herb chicken keeps lunch effortless',
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1 }],
          snacks: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
        },
      },
      {
        note: 'Reset & batch-bake egg cups for the week ahead',
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'beef-broccoli-stirfry', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'mild-deficit-recomp',
    name: 'Mild Deficit & Recomp (-10%)',
    tagline: 'Steady ~1,655 kcal body-recomposition split with 120g protein daily',
    focusTag: 'High Protein',
    estimatedWeeklyCost: 101,
    avgDailyCalories: 1654,
    avgDailyProtein: 120,
    days: [
      {
        note: 'Moderate deficit with high protein retention',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'miso-salmon-bowl', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1 }],
          snacks: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'beef-broccoli-stirfry', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        note: 'Sunday batch cook for effortless Monday lunch',
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'low-carb-steady',
    name: 'Low-Carb Steady Energy',
    tagline: 'Reduced-carb, high-protein plates (~1,540 kcal) for steady glucose & focus',
    focusTag: 'Low Carb',
    estimatedWeeklyCost: 99,
    avgDailyCalories: 1541,
    avgDailyProtein: 114,
    days: [
      {
        note: 'Low-glycemic protein & healthy fats all week',
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1 }],
          snacks: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1 }],
          snacks: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1 }],
          snacks: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'balanced-maintenance',
    name: 'Balanced Maintenance (0%)',
    tagline: '~1,955 kcal daily rhythm with balanced macros, whole grains & variety',
    focusTag: 'Batch Friendly',
    estimatedWeeklyCost: 118,
    avgDailyCalories: 1953,
    avgDailyProtein: 129,
    days: [
      {
        note: 'Calibrated right around a 2,000 kcal maintenance target',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'miso-salmon-bowl', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1.5 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1.5 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'tofu-peanut-noodle-salad', servings: 1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1.5 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1.5 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'lean-gain-surplus',
    name: 'Lean Muscle Gain (+12% Surplus)',
    tagline: 'Clean ~2,460 kcal surplus & 177g protein for muscle growth without fluff',
    focusTag: 'High Protein',
    estimatedWeeklyCost: 145,
    avgDailyCalories: 2458,
    avgDailyProtein: 177,
    days: [
      {
        note: 'Training surplus — double-portioned protein mains & energy-dense oats',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1.5 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1.5 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1.5 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1.5 }],
          lunch: [{ recipeId: 'miso-salmon-bowl', servings: 1.5, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1.5 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1.5, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1.5 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1.5 }],
          lunch: [{ recipeId: 'beef-broccoli-stirfry', servings: 1.5, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1.5 }],
          snacks: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1.5 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1.5 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1.5 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1.5 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1.5 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1.5 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1.5 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'endurance-fuel',
    name: 'Active Training & Endurance',
    tagline: 'Carb-fueled ~2,670 kcal plates & 175g protein for high-output athletes',
    focusTag: 'High Protein',
    estimatedWeeklyCost: 151,
    avgDailyCalories: 2668,
    avgDailyProtein: 175,
    days: [
      {
        note: 'Complex-carb + protein glycogen loading for training days',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 2 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1.5 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1.5 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 2 }],
          lunch: [{ recipeId: 'pasta-al-limone-peas', servings: 1.5, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1.5 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 2 }],
          lunch: [{ recipeId: 'miso-salmon-bowl', servings: 1.5, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1.5 }],
          lunch: [{ recipeId: 'beef-broccoli-stirfry', servings: 1.5, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 2 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 2 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1.5, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'coconut-lentil-dal', servings: 2 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 2 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1.5 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1.5 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 2 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1.5 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1.5 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'high-protein',
    name: 'High Protein Performance',
    tagline: 'Lean meats, salmon, eggs & Greek yogurt hitting 150g+ protein daily',
    focusTag: 'High Protein',
    estimatedWeeklyCost: 112,
    avgDailyCalories: 1960,
    avgDailyProtein: 158,
    days: [
      {
        note: 'Sunday prep ready — oats & egg cups portioned',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        note: 'Enjoy leftover herb chicken for lunch',
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'miso-salmon-bowl', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        note: 'Midweek quick dinner',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'beef-broccoli-stirfry', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          snacks: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        note: 'Evening grocery shop & Sunday batch prep',
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'budget-smart',
    name: 'Smart Budget Staples',
    tagline: 'High-value pantry legumes, oats, eggs & batch skillets under $65/wk',
    focusTag: 'Budget',
    estimatedWeeklyCost: 58,
    avgDailyCalories: 1780,
    avgDailyProtein: 94,
    days: [
      {
        note: 'Make large pot of lentil dal for Mon/Tue',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1 }],
          dinner: [{ recipeId: 'coconut-lentil-dal', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'coconut-lentil-dal', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'pasta-al-limone-peas', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'coconut-lentil-dal', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'coconut-lentil-dal', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'pasta-al-limone-peas', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'quick-20-min',
    name: '20-Minute Weeknights',
    tagline: 'Minimal cleanup and fast skillets for busy schedules',
    focusTag: 'Quick',
    estimatedWeeklyCost: 92,
    avgDailyCalories: 1750,
    avgDailyProtein: 118,
    days: [
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'pasta-al-limone-peas', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 1 }],
          dinner: [{ recipeId: 'garlic-shrimp-zucchini-noodles', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'beef-broccoli-stirfry', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
    ],
  },
  {
    id: 'family-table',
    name: 'Family Batch & Leftovers',
    tagline: '4-serving crowd-pleasers with intentional next-day lunches',
    focusTag: 'Batch Friendly',
    estimatedWeeklyCost: 138,
    avgDailyCalories: 1920,
    avgDailyProtein: 122,
    days: [
      {
        note: 'Family roast chicken night',
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 2 }],
          lunch: [{ recipeId: 'grilled-chicken-caesar-wrap', servings: 2 }],
          dinner: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 4 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 2 }],
        },
      },
      {
        note: 'Pack leftover roast chicken lunches',
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 2 }],
          lunch: [{ recipeId: 'herb-lemon-chicken-skillet', servings: 2, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 4 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 2 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 2 }],
          lunch: [{ recipeId: 'pasta-al-limone-peas', servings: 2, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 4 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 2 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 2 }],
          lunch: [{ recipeId: 'turkey-taco-quinoa-skillet', servings: 2, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 4 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 2 }],
        },
      },
      {
        note: 'Friday easy stir-fry',
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 2 }],
          lunch: [{ recipeId: 'sheet-pan-sausage-peppers', servings: 2, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'beef-broccoli-stirfry', servings: 4 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 2 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 2 }],
          lunch: [{ recipeId: 'beef-broccoli-stirfry', servings: 2, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'miso-salmon-bowl', servings: 4 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 2 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 2 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 2 }],
          dinner: [{ recipeId: 'coconut-lentil-dal', servings: 4 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 2 }],
        },
      },
    ],
  },
  {
    id: 'vegetarian-fresh',
    name: 'Plant-Forward Vegetarian',
    tagline: 'Colorful produce, red lentils, halloumi, tofu & whole grains',
    focusTag: 'Vegetarian',
    estimatedWeeklyCost: 79,
    avgDailyCalories: 1740,
    avgDailyProtein: 88,
    days: [
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'coconut-lentil-dal', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'coconut-lentil-dal', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'tofu-peanut-noodle-salad', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'spinach-feta-egg-muffins', servings: 1 }],
          lunch: [{ recipeId: 'tofu-peanut-noodle-salad', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'pasta-al-limone-peas', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'coconut-lentil-dal', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'berry-almond-overnight-oats', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'tofu-peanut-noodle-salad', servings: 1 }],
          snacks: [{ recipeId: 'edamame-sea-salt-snack', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'avocado-sourdough-poached-eggs', servings: 1 }],
          lunch: [{ recipeId: 'coconut-lentil-dal', servings: 1, isLeftover: true, leftoverOffsetDays: -1 }],
          dinner: [{ recipeId: 'pasta-al-limone-peas', servings: 1 }],
          snacks: [{ recipeId: 'apple-peanut-butter-yogurt', servings: 1 }],
        },
      },
      {
        slots: {
          breakfast: [{ recipeId: 'cottage-cheese-protein-pancakes', servings: 1 }],
          lunch: [{ recipeId: 'mediterranean-chickpea-salad', servings: 1 }],
          dinner: [{ recipeId: 'coconut-lentil-dal', servings: 1 }],
          snacks: [{ recipeId: 'hummus-veggie-protein-box', servings: 1 }],
        },
      },
    ],
  },
];

export function getTemplateMatchScore(
  template: MealTemplate,
  targets: NutritionTargets
): { matchPercent: number; calDelta: number; proteinDelta: number } {
  const calDelta = template.avgDailyCalories - targets.calories;
  const proteinDelta = template.avgDailyProtein - targets.protein;
  const calRatioErr = Math.abs(calDelta) / Math.max(800, targets.calories);
  const proRatioErr = Math.abs(proteinDelta) / Math.max(50, targets.protein);
  const rawScore = 100 - (calRatioErr * 80 + proRatioErr * 40);
  return {
    matchPercent: Math.max(35, Math.min(99, Math.round(rawScore))),
    calDelta,
    proteinDelta,
  };
}

export function buildTargetMatchedTemplate(
  targets: NutritionTargets,
  recipes: Recipe[]
): MealTemplate {
  const breakfasts = recipes.filter((r) => r.mealTypes.includes('breakfast'));
  const lunches = recipes.filter((r) => r.mealTypes.includes('lunch'));
  const dinners = recipes.filter((r) => r.mealTypes.includes('dinner'));
  const snacks = recipes.filter((r) => r.mealTypes.includes('snacks'));

  const poolB = breakfasts.length > 0 ? breakfasts : recipes;
  const poolL = lunches.length > 0 ? lunches : recipes;
  const poolD = dinners.length > 0 ? dinners : recipes;
  const poolS = snacks.length > 0 ? snacks : recipes;

  const targetCal = Math.max(1000, targets.calories);
  const targetPro = Math.max(50, targets.protein);

  const scaleOptionsForTarget =
    targetCal <= 1550
      ? [
          { b: 1, l: 1, d: 1, s: 0 },
          { b: 1, l: 0.75, d: 1, s: 1 },
          { b: 1, l: 1, d: 1, s: 1 },
        ]
      : targetCal <= 2150
      ? [
          { b: 1, l: 1, d: 1, s: 1 },
          { b: 1, l: 1, d: 1.5, s: 1 },
          { b: 1.5, l: 1, d: 1, s: 1 },
        ]
      : [
          { b: 1.5, l: 1, d: 1.5, s: 1 },
          { b: 1.5, l: 1.5, d: 1.5, s: 1 },
          { b: 2, l: 1.5, d: 1.5, s: 1 },
          { b: 2, l: 1.5, d: 2, s: 1 },
        ];

  const days: MealTemplate['days'] = [];
  const usedCount = new Map<string, number>();

  let totalWeekCal = 0;
  let totalWeekPro = 0;
  let totalWeekCost = 0;
  let prevDinnerId: string | null = null;

  for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
    let bestScore = Number.POSITIVE_INFINITY;
    let bestCombo: {
      b: Recipe;
      l: Recipe;
      d: Recipe;
      s: Recipe | null;
      scales: { b: number; l: number; d: number; s: number };
      lIsLeftover: boolean;
      dayCal: number;
      dayPro: number;
    } | null = null;

    const leftoverCandidate: Recipe | null =
      dayIdx % 2 === 1 && prevDinnerId
        ? poolL.find((r) => r.id === prevDinnerId) ||
          poolD.find((r) => r.id === prevDinnerId) ||
          null
        : null;
    const lunchCandidates: Recipe[] = leftoverCandidate ? [leftoverCandidate] : poolL;

    for (const b of poolB) {
      for (const l of lunchCandidates) {
        for (const d of poolD) {
          if (!leftoverCandidate && d.id === l.id && poolD.length > 1) continue;
          const snackCandidates: Array<Recipe | null> =
            targetCal <= 1550 ? [null, ...poolS] : poolS;

          for (const s of snackCandidates) {
            for (const scales of scaleOptionsForTarget) {
              if (s === null && scales.s > 0) continue;
              if (s !== null && scales.s === 0) continue;

              const dayCal =
                b.macrosPerServing.calories * scales.b +
                l.macrosPerServing.calories * scales.l +
                d.macrosPerServing.calories * scales.d +
                (s ? s.macrosPerServing.calories * scales.s : 0);

              const dayPro =
                b.macrosPerServing.protein * scales.b +
                l.macrosPerServing.protein * scales.l +
                d.macrosPerServing.protein * scales.d +
                (s ? s.macrosPerServing.protein * scales.s : 0);

              const calErr = Math.abs(dayCal - targetCal) / targetCal;
              const proErr = Math.abs(dayPro - targetPro) / targetPro;
              const repeatPenalty =
                ((usedCount.get(b.id) || 0) +
                  (leftoverCandidate ? 0 : usedCount.get(l.id) || 0) +
                  (usedCount.get(d.id) || 0) * 1.4 +
                  (s ? (usedCount.get(s.id) || 0) * 0.5 : 0)) *
                0.045;

              const score = calErr + proErr * 0.65 + repeatPenalty;
              if (score < bestScore) {
                bestScore = score;
                bestCombo = {
                  b,
                  l,
                  d,
                  s,
                  scales,
                  lIsLeftover: Boolean(leftoverCandidate),
                  dayCal,
                  dayPro,
                };
              }
            }
          }
        }
      }
    }

    if (!bestCombo) continue;

    usedCount.set(bestCombo.b.id, (usedCount.get(bestCombo.b.id) || 0) + 1);
    if (!bestCombo.lIsLeftover) {
      usedCount.set(bestCombo.l.id, (usedCount.get(bestCombo.l.id) || 0) + 1);
    }
    usedCount.set(bestCombo.d.id, (usedCount.get(bestCombo.d.id) || 0) + 1);
    if (bestCombo.s) {
      usedCount.set(bestCombo.s.id, (usedCount.get(bestCombo.s.id) || 0) + 1);
    }

    prevDinnerId = bestCombo.d.id;
    totalWeekCal += bestCombo.dayCal;
    totalWeekPro += bestCombo.dayPro;

    const costFor = (r: Recipe, srv: number) =>
      (r.ingredients.reduce((acc, ing) => acc + ing.estimatedPrice, 0) /
        Math.max(1, r.servings)) *
      srv;

    totalWeekCost +=
      costFor(bestCombo.b, bestCombo.scales.b) +
      costFor(bestCombo.l, bestCombo.scales.l) +
      costFor(bestCombo.d, bestCombo.scales.d) +
      (bestCombo.s ? costFor(bestCombo.s, bestCombo.scales.s) : 0);

    days.push({
      note:
        dayIdx === 0
          ? `Tailored to your ${Math.round(targetCal).toLocaleString()} kcal · ${Math.round(targetPro)}g protein estimate`
          : bestCombo.lIsLeftover
          ? `Leftover ${bestCombo.l.title} from previous dinner`
          : undefined,
      slots: {
        breakfast: [{ recipeId: bestCombo.b.id, servings: bestCombo.scales.b }],
        lunch: [
          {
            recipeId: bestCombo.l.id,
            servings: bestCombo.scales.l,
            ...(bestCombo.lIsLeftover
              ? { isLeftover: true, leftoverOffsetDays: -1 }
              : {}),
          },
        ],
        dinner: [{ recipeId: bestCombo.d.id, servings: bestCombo.scales.d }],
        snacks: bestCombo.s
          ? [{ recipeId: bestCombo.s.id, servings: bestCombo.scales.s }]
          : [],
      },
    });
  }

  const avgDailyCalories = Math.round(totalWeekCal / Math.max(1, days.length));
  const avgDailyProtein = Math.round(totalWeekPro / Math.max(1, days.length));
  const estimatedWeeklyCost = Math.max(25, Math.round(totalWeekCost));

  const focusTag: MealTemplate['focusTag'] =
    targetPro / (targetCal / 1000) >= 72
      ? 'High Protein'
      : targets.carbs <= 130
      ? 'Low Carb'
      : 'Batch Friendly';

  return {
    id: `target-fit-${Math.round(targetCal)}-${Math.round(targetPro)}`,
    name: `Daily Estimate Match (${Math.round(targetCal).toLocaleString()} kcal)`,
    tagline: `Custom-built around your ${Math.round(targetCal).toLocaleString()} kcal & ${Math.round(targetPro)}g protein target with smart leftovers`,
    focusTag,
    estimatedWeeklyCost,
    avgDailyCalories,
    avgDailyProtein,
    days,
  };
}

export function instantiateTemplateForWeek(
  template: MealTemplate,
  weekDates: string[],
  existingDays: Record<string, DayPlan>
): Record<string, DayPlan> {
  const updated = { ...existingDays };
  const uid = () => Math.random().toString(36).slice(2, 9);

  weekDates.forEach((date, dayIndex) => {
    const tmplDay = template.days[dayIndex % template.days.length];
    const baseSlots = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    } as DayPlan['slots'];

    (['breakfast', 'lunch', 'dinner', 'snacks'] as const).forEach((slotKey) => {
      const entries = tmplDay.slots[slotKey] || [];
      baseSlots[slotKey] = entries.map((entry) => ({
        instanceId: `${date}-${slotKey}-${uid()}`,
        recipeId: entry.recipeId,
        servings: entry.servings,
        isLeftover: entry.isLeftover,
        leftoverFromDate:
          entry.isLeftover && entry.leftoverOffsetDays !== undefined
            ? addDaysISO(date, entry.leftoverOffsetDays)
            : undefined,
      }));
    });

    updated[date] = {
      date,
      slots: baseSlots,
      note: tmplDay.note || existingDays[date]?.note || '',
    };
  });

  return updated;
}
