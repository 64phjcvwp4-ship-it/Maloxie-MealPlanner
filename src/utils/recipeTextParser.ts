import {
  DietaryTag,
  DifficultyLevel,
  GroceryCategory,
  Ingredient,
  MealSlotType,
} from '../types/mealPlanner';

export interface ParsedRecipeTextResult {
  title: string;
  subtitle: string;
  cuisine?: string;
  mealTypes: MealSlotType[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  difficulty: DifficultyLevel;
  servings: number;
  dietaryTags: DietaryTag[];
  macrosPerServing: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  ingredients: Ingredient[];
  instructions: string[];
}

const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 0.5,
  '⅓': 0.33,
  '⅔': 0.67,
  '¼': 0.25,
  '¾': 0.75,
  '⅕': 0.2,
  '⅖': 0.4,
  '⅗': 0.6,
  '⅘': 0.8,
  '⅙': 0.17,
  '⅚': 0.83,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

const UNIT_ALIASES: Record<string, string> = {
  g: 'g',
  gram: 'g',
  grams: 'g',
  kg: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  lb: 'lb',
  lbs: 'lb',
  pound: 'lb',
  pounds: 'lb',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  l: 'L',
  liter: 'L',
  liters: 'L',
  tsp: 'tsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tbsp: 'tbsp',
  tbs: 'tbsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  cup: 'cup',
  cups: 'cups',
  clove: 'cloves',
  cloves: 'cloves',
  slice: 'slices',
  slices: 'slices',
  can: 'can',
  cans: 'cans',
  bunch: 'bunch',
  bunches: 'bunch',
  pinch: 'pinch',
  sprig: 'sprig',
  sprigs: 'sprigs',
  piece: 'piece',
  pieces: 'pieces',
  fillet: 'fillet',
  fillets: 'fillets',
  head: 'head',
  heads: 'heads',
  stalk: 'stalks',
  stalks: 'stalks',
  package: 'pkg',
  packages: 'pkg',
  pkg: 'pkg',
  bag: 'bag',
  bags: 'bag',
  jar: 'jar',
  jars: 'jar',
};

function inferIngredientCategory(name: string): { category: GroceryCategory; price: number } {
  const n = name.toLowerCase();
  if (
    /\b(chicken|turkey|beef|steak|pork|salmon|tuna|cod|shrimp|prawn|fish|lamb|bacon|sausage|duck|tilapia|halibut|crab|tofu|tempeh)\b/.test(
      n
    )
  ) {
    return { category: 'Meat & Fish', price: 4.5 };
  }
  if (
    /\b(milk|cream|yogurt|butter|cheese|parmesan|mozzarella|feta|cheddar|ricotta|egg|eggs|sour cream|kefir|ghee|cottage cheese)\b/.test(
      n
    )
  ) {
    return { category: 'Dairy & Eggs', price: 2.25 };
  }
  if (/\b(frozen|edamame|ice)\b/.test(n)) {
    return { category: 'Frozen', price: 2.0 };
  }
  if (
    /\b(bread|sourdough|tortilla|wrap|bagel|bun|roll|pita|naan|rice|quinoa|pasta|spaghetti|noodle|oat|oats|flour|couscous|farro|barley|granola)\b/.test(
      n
    )
  ) {
    return { category: 'Bakery & Grains', price: 1.75 };
  }
  if (
    /\b(oil|olive oil|sesame oil|vinegar|salt|pepper|paprika|cumin|oregano|thyme|rosemary|cinnamon|turmeric|chili|garlic powder|onion powder|spice|ginger powder|curry|nutmeg|cayenne|vanilla|seasoning)\b/.test(
      n
    )
  ) {
    return { category: 'Spices & Oils', price: 0.65 };
  }
  if (
    /\b(tomato|onion|garlic|spinach|kale|broccoli|carrot|pepper|bell pepper|cucumber|lettuce|avocado|lemon|lime|apple|banana|berry|berries|mushroom|zucchini|potato|sweet potato|celery|cilantro|parsley|basil|scallion|green onion|ginger|corn|cabbage|cauliflower|asparagus|eggplant|squash)\b/.test(
      n
    )
  ) {
    return { category: 'Produce', price: 1.6 };
  }
  return { category: 'Pantry', price: 1.5 };
}

function parseLeadingQuantity(tokens: string[]): { quantity: number; restIndex: number } {
  if (tokens.length === 0) return { quantity: 1, restIndex: 0 };

  const parseToken = (tok: string): number | null => {
    const clean = tok.replace(/[(),]/g, '');
    if (UNICODE_FRACTIONS[clean] !== undefined) return UNICODE_FRACTIONS[clean];
    const mixedUnicode = clean.match(/^(\d+)([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
    if (mixedUnicode) {
      return Number(mixedUnicode[1]) + (UNICODE_FRACTIONS[mixedUnicode[2]] || 0);
    }
    const fracMatch = clean.match(/^(\d+)\/(\d+)$/);
    if (fracMatch) {
      const den = Number(fracMatch[2]);
      return den > 0 ? Number(fracMatch[1]) / den : null;
    }
    const rangeMatch = clean.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/);
    if (rangeMatch) {
      return Number(rangeMatch[1]);
    }
    if (/^\d+(?:\.\d+)?$/.test(clean)) {
      return Number(clean);
    }
    return null;
  };

  // Support compact glued quantity+unit like "300g" or "2oz"
  const compactMatch = tokens[0].match(/^(\d+(?:\.\d+)?)([a-zA-Z]+)$/);
  if (compactMatch && UNIT_ALIASES[compactMatch[2].toLowerCase()]) {
    return { quantity: Math.max(0.1, Number(compactMatch[1])), restIndex: 0 };
  }

  const first = parseToken(tokens[0]);
  if (first === null) return { quantity: 1, restIndex: 0 };
  let total = first;
  let idx = 1;

  if (tokens.length > 1) {
    const second = parseToken(tokens[1]);
    if (second !== null && second > 0 && second < 1) {
      total += second;
      idx = 2;
    }
  }

  return { quantity: Math.max(0.1, Math.round(total * 100) / 100), restIndex: idx };
}

function parseIngredientLine(rawLine: string, idx: number): Ingredient | null {
  const cleaned = rawLine
    .replace(/^[-•*▪◦●□☐✓✔]+\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length < 2) return null;

  const tokens = cleaned.split(/\s+/);
  // Check compact quantity+unit e.g. "250g chicken"
  const compactMatch = tokens[0].match(/^(\d+(?:\.\d+)?)([a-zA-Z]+)$/);
  let quantity = 1;
  let unit = 'whole';
  let cursor = 0;

  if (compactMatch && UNIT_ALIASES[compactMatch[2].toLowerCase()]) {
    quantity = Math.max(0.1, Number(compactMatch[1]));
    unit = UNIT_ALIASES[compactMatch[2].toLowerCase()];
    cursor = 1;
  } else {
    const parsedQty = parseLeadingQuantity(tokens);
    quantity = parsedQty.quantity;
    cursor = parsedQty.restIndex;
    if (cursor < tokens.length) {
      const candidate = tokens[cursor].toLowerCase().replace(/[.,;:]+$/, '');
      if (UNIT_ALIASES[candidate]) {
        unit = UNIT_ALIASES[candidate];
        cursor += 1;
      }
    }
  }

  let name = tokens.slice(cursor).join(' ').trim();
  if (!name) name = cleaned;
  if (name.length > 72 && name.includes(',')) {
    name = name.split(',')[0].trim();
  }

  const { category, price } = inferIngredientCategory(name);
  return {
    id: `parsed-${Date.now()}-${idx}`,
    name: name.charAt(0).toUpperCase() + name.slice(1),
    quantity,
    unit,
    category,
    estimatedPrice: price,
  };
}

function parseTimeToken(text: string): number {
  let total = 0;
  const hrMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b/i);
  const minMatch = text.match(/(\d+)\s*(?:minutes?|mins?|m)\b/i);
  if (hrMatch) total += Math.round(Number(hrMatch[1]) * 60);
  if (minMatch) total += Number(minMatch[1]);
  if (!hrMatch && !minMatch) {
    const bare = text.match(/\b(\d+)\b/);
    if (bare) total = Number(bare[1]);
  }
  return Math.max(0, total);
}

function inferMealTypes(title: string, text: string): MealSlotType[] {
  const combined = `${title} ${text}`.toLowerCase();
  const slots: MealSlotType[] = [];
  if (/\b(breakfast|brunch|oat|oatmeal|pancake|waffle|smoothie|granola|omelet|omelette|toast)\b/.test(combined)) {
    slots.push('breakfast');
  }
  if (/\b(lunch|salad|sandwich|wrap|bowl|soup|bento)\b/.test(combined)) {
    slots.push('lunch');
  }
  if (/\b(snack|appetizer|dip|bar|bite|trail mix|yogurt|smoothie)\b/.test(combined)) {
    slots.push('snacks');
  }
  if (/\b(dinner|entree|main|supper|roast|pasta|curry|stir-fry|skillet|bake|stew|salmon|chicken|steak|tofu)\b/.test(combined)) {
    slots.push('dinner');
  }
  if (slots.length === 0) slots.push('dinner', 'lunch');
  return Array.from(new Set(slots));
}

function inferDietaryTags(
  textBlob: string,
  ingredients: Ingredient[],
  macros: { calories: number; protein: number; carbs: number },
  totalTimeMinutes: number
): DietaryTag[] {
  const tags: DietaryTag[] = [];
  const lower = textBlob.toLowerCase();
  const hasMeatOrFish = ingredients.some((i) => i.category === 'Meat & Fish');
  const hasDairy = ingredients.some(
    (i) => i.category === 'Dairy & Eggs' && !/\begg/i.test(i.name)
  );

  if (macros.protein >= 25 || /\bhigh[- ]protein\b/.test(lower)) tags.push('High Protein');
  if ((macros.carbs > 0 && macros.carbs <= 25) || /\b(low[- ]carb|keto)\b/.test(lower)) {
    tags.push('Low Carb');
  }
  if (!hasMeatOrFish || /\b(vegetarian|vegan)\b/.test(lower)) tags.push('Vegetarian');
  if (/\bgluten[- ]free\b/.test(lower)) tags.push('Gluten-Free');
  if (!hasDairy || /\b(dairy[- ]free|vegan)\b/.test(lower)) tags.push('Dairy-Free');
  if (totalTimeMinutes > 0 && totalTimeMinutes <= 25) tags.push('Quick');
  if (tags.length === 0) tags.push('Batch Friendly');
  return tags.slice(0, 4);
}

export function parseRecipeFromText(rawText: string): ParsedRecipeTextResult | null {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return null;

  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return null;

  const NOISE_RE = /^(print|save|jump to recipe|pin|share|rate|review|advertisement|ads?)$/i;
  const cleanLines = lines.filter((l) => !NOISE_RE.test(l));
  if (cleanLines.length === 0) return null;

  let title = '';
  let prepTimeMinutes = 10;
  let cookTimeMinutes = 20;
  let servings = 2;
  let calories = 450;
  let protein = 28;
  let carbs = 40;
  let fat = 16;

  let section: 'header' | 'ingredients' | 'instructions' | 'nutrition' = 'header';
  const ingredientLines: string[] = [];
  const instructionLines: string[] = [];
  const subtitleCandidates: string[] = [];

  for (let i = 0; i < cleanLines.length; i += 1) {
    const line = cleanLines[i];

    if (/^(ingredients|what you need|for the|you['’]?ll need)\s*:?$/i.test(line)) {
      section = 'ingredients';
      continue;
    }
    if (/^(instructions|directions|method|steps|preparation|how to make it)\s*:?$/i.test(line)) {
      section = 'instructions';
      continue;
    }
    if (/^(nutrition|nutrition facts|macros)\s*:?$/i.test(line)) {
      section = 'nutrition';
      continue;
    }

    // Inline metadata extractors
    const prepMatch = line.match(/\bprep(?:\s*time)?\s*[:\-]\s*(.+)/i);
    if (prepMatch) {
      prepTimeMinutes = parseTimeToken(prepMatch[1]) || prepTimeMinutes;
      continue;
    }
    const cookMatch = line.match(/\bcook(?:\s*time)?\s*[:\-]\s*(.+)/i);
    if (cookMatch) {
      cookTimeMinutes = parseTimeToken(cookMatch[1]) || cookTimeMinutes;
      continue;
    }
    const totalMatch = line.match(/\btotal(?:\s*time)?\s*[:\-]\s*(.+)/i);
    if (totalMatch) {
      const tot = parseTimeToken(totalMatch[1]);
      if (tot > 0) {
        prepTimeMinutes = Math.max(5, Math.round(tot * 0.35));
        cookTimeMinutes = Math.max(0, tot - prepTimeMinutes);
      }
      continue;
    }
    const srvMatch = line.match(/\b(?:servings?|yields?|makes)\s*[:\-]?\s*(\d+)/i);
    if (srvMatch && line.length < 40) {
      servings = Math.max(1, Math.min(12, Number(srvMatch[1])));
      continue;
    }

    const calMatch = line.match(/\b(?:calories?|kcal)\s*[:\-]?\s*(\d+)/i) || line.match(/(\d+)\s*(?:kcal|calories?)\b/i);
    const proMatch = line.match(/\bprotein\s*[:\-]?\s*(\d+)\s*g?\b/i) || line.match(/(\d+)\s*g\s*protein\b/i);
    const carbMatch = line.match(/\b(?:carbs?|carbohydrates?)\s*[:\-]?\s*(\d+)\s*g?\b/i);
    const fatMatch = line.match(/\bfat\s*[:\-]?\s*(\d+)\s*g?\b/i);

    if (
      (section === 'nutrition' || line.length < 85) &&
      (calMatch || proMatch || carbMatch || fatMatch)
    ) {
      if (calMatch) calories = Math.max(0, Number(calMatch[1]));
      if (proMatch) protein = Math.max(0, Number(proMatch[1]));
      if (carbMatch) carbs = Math.max(0, Number(carbMatch[1]));
      if (fatMatch) fat = Math.max(0, Number(fatMatch[1]));
      if (section === 'nutrition' || /^(calories|protein|carbs|fat|nutrition)/i.test(line)) {
        continue;
      }
    }

    if (!title && section === 'header' && !/^[-•*\d]/.test(line)) {
      title = line.replace(/^#+\s*/, '').slice(0, 140);
      continue;
    }

    const looksLikeNumberedStep = /^\d+[.)]\s+\S/.test(line);
    const looksLikeBulletOrQty =
      /^[-•*▪◦●□☐]\s+/.test(line) ||
      /^(?:\d+(?:\/\d+|\.\d+)?|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])(?:\s|[a-zA-Z])/.test(line);

    if (section === 'ingredients') {
      if (looksLikeNumberedStep && line.length > 42) {
        section = 'instructions';
        instructionLines.push(line.replace(/^\d+[.)]\s*/, '').trim());
      } else {
        ingredientLines.push(line);
      }
    } else if (section === 'instructions') {
      instructionLines.push(line.replace(/^\d+[.)]\s*/, '').replace(/^[-•*]\s*/, '').trim());
    } else if (section === 'header') {
      if (looksLikeNumberedStep) {
        section = 'instructions';
        instructionLines.push(line.replace(/^\d+[.)]\s*/, '').trim());
      } else if (looksLikeBulletOrQty && line.length < 110) {
        section = 'ingredients';
        ingredientLines.push(line);
      } else if (subtitleCandidates.length === 0 && line.length <= 180) {
        subtitleCandidates.push(line);
      } else if (line.length > 45) {
        instructionLines.push(line);
      }
    }
  }

  if (!title) {
    title = cleanLines[0].replace(/^#+\s*/, '').slice(0, 140);
  }

  const ingredients = ingredientLines
    .map((line, idx) => parseIngredientLine(line, idx))
    .filter((item): item is Ingredient => item !== null)
    .slice(0, 40);

  const instructions =
    instructionLines.length > 0
      ? instructionLines.slice(0, 25)
      : ['Prepare and measure all listed ingredients.', 'Cook according to your preferred method and serve warm.'];

  const macrosPerServing = { calories, protein, carbs, fat };
  const mealTypes = inferMealTypes(title, normalized);
  const dietaryTags = inferDietaryTags(
    `${title} ${normalized}`,
    ingredients,
    macrosPerServing,
    prepTimeMinutes + cookTimeMinutes
  );

  const difficulty: DifficultyLevel =
    prepTimeMinutes + cookTimeMinutes <= 25 && instructions.length <= 5
      ? 'Easy'
      : instructions.length >= 9 || prepTimeMinutes + cookTimeMinutes >= 60
      ? 'Chef'
      : 'Medium';

  return {
    title,
    subtitle: subtitleCandidates[0] || 'Imported from pasted recipe notes',
    mealTypes,
    prepTimeMinutes,
    cookTimeMinutes,
    difficulty,
    servings,
    dietaryTags,
    macrosPerServing,
    ingredients,
    instructions,
  };
}
