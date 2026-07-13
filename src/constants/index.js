// App-wide constants: expense categories, household sizing, checklist/grocery
// seed data, and the free-units threshold for the Karnataka Gruha Jyothi scheme.

export const HOUSEHOLD_MIN = 2;
export const HOUSEHOLD_MAX = 6;
export const HOUSEHOLD_DEFAULT = 3;

// Karnataka Gruha Jyothi: up to 200 free units/month per eligible connection.
export const FREE_UNITS_THRESHOLD = 200;

export const EXPENSE_CATEGORIES = [
  { key: 'Rent', icon: 'home', color: '#4F46E5' },
  { key: 'Electricity', icon: 'flash', color: '#D97706' },
  { key: 'Water', icon: 'water', color: '#0EA5E9' },
  { key: 'Groceries', icon: 'cart', color: '#059669' },
  { key: 'Food', icon: 'restaurant', color: '#EA580C' },
  { key: 'Gas', icon: 'flame', color: '#DC2626' },
  { key: 'Internet', icon: 'wifi', color: '#7C3AED' },
  { key: 'Household Items', icon: 'cube', color: '#0D9488' },
  { key: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280' },
];

export function categoryMeta(key) {
  return (
    EXPENSE_CATEGORIES.find((c) => c.key === key) ||
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

export const SPLIT_TYPES = {
  EQUAL: 'equal',
  UNEQUAL: 'unequal',
  PERCENT: 'percent',
  SHARES: 'shares',
};

// Seed checklist. `scope: 'shared'` items are one per household; `scope:
// 'personal'` items are cloned per member into private checklists.
export const CHECKLIST_SEED = [
  // Admin (shared)
  { category: 'Admin', scope: 'shared', title: 'PG notice given' },
  { category: 'Admin', scope: 'shared', title: 'Rental agreement signed & notarized' },
  { category: 'Admin', scope: 'shared', title: 'Deposit contribution documented' },
  { category: 'Admin', scope: 'shared', title: 'Move-in condition photos taken' },
  { category: 'Admin', scope: 'shared', title: 'Address updated (Aadhaar/bank/employer)' },
  { category: 'Admin', scope: 'shared', title: 'Water/electricity billing confirmed with landlord' },

  // Shared Appliances & Furniture
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Fridge' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Washing machine' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Gas stove + regulator' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Cylinder deposit' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Cookware set' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Plates/glasses/storage' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Curtains' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Cleaning kit' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Extension boards' },
  { category: 'Shared Appliances & Furniture', scope: 'shared', title: 'Wi-Fi router' },

  // Personal (cloned per member)
  { category: 'Personal Items', scope: 'personal', title: 'Mattress' },
  { category: 'Personal Items', scope: 'personal', title: 'Study table + chair' },
  { category: 'Personal Items', scope: 'personal', title: 'Bedsheet/pillow/blanket' },
  { category: 'Personal Items', scope: 'personal', title: 'Wardrobe' },
  { category: 'Personal Items', scope: 'personal', title: 'Study lamp' },
];

export const CHECKLIST_STATUSES = ['Not started', 'Bought', 'Done'];

export const GROCERY_SEED = [
  { name: 'Rice', category: 'Staples', isRecurring: false },
  { name: 'Atta / wheat flour', category: 'Staples', isRecurring: false },
  { name: 'Cooking oil', category: 'Staples', isRecurring: false },
  { name: 'Milk', category: 'Protein/Health items', isRecurring: true },
  { name: 'Paneer', category: 'Protein/Health items', isRecurring: false },
  { name: 'Soy chunks', category: 'Protein/Health items', isRecurring: false },
  { name: 'Eggs', category: 'Protein/Health items', isRecurring: false },
  { name: 'Dishwash liquid', category: 'Kitchen supplies', isRecurring: true },
  { name: 'Gas cylinder', category: 'Kitchen supplies', isRecurring: true },
];

export const GROCERY_CATEGORIES = ['Staples', 'Protein/Health items', 'Kitchen supplies', 'Other'];

// Vegetarian high-protein tip cards for the Personal tab (informational only).
export const PROTEIN_TIPS = [
  { food: 'Paneer', tip: '~18g protein per 100g. Grill or add to curries — great for weight gain.' },
  { food: 'Soy chunks', tip: '~52g protein per 100g dry. Soak, squeeze, and add to any gravy.' },
  { food: 'Dal (lentils)', tip: '~9g protein per cooked cup. Cheap, filling daily staple.' },
  { food: 'Milk', tip: '~8g protein per glass. A glass before bed adds easy calories.' },
  { food: 'Peanut butter', tip: '~7g protein per 2 tbsp, calorie-dense — ideal on toast or banana.' },
  { food: 'Banana + milk', tip: 'Classic calorie-surplus combo for healthy weight gain.' },
  { food: 'Greek yogurt / curd', tip: '~10g protein per cup, good with fruit and honey.' },
];

// A unique-enough 6-char invite code (excludes ambiguous chars).
export function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
