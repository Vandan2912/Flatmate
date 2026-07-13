# Design brief prompt — paste this into a fresh Claude conversation

Copy everything below the line into claude.ai (or the Claude app) to get UI/UX
design direction for FlatSync. It's self-contained — that conversation has none
of this project's context, so don't trim it.

---

I'm designing the UI/UX for **FlatSync**, a cross-platform mobile app (iOS +
Android, built with Expo/React Native) for roommates who share a flat. Think
"Splitwise + a move-in checklist + utilities + groceries, in one app." I want
your help creating a polished, cohesive visual design system and screen-by-screen
design direction — not code, just design thinking, mockup descriptions, and
concrete design decisions I can hand to a developer (me, working with Claude
Code) to implement.

## What the app does (features)

1. **Expense splitting** (Splitwise-style) — add an expense, split it 4 ways
   (equally, by percentage, by exact amount, or by shares), see who owes whom,
   settle up, view monthly summaries, set up recurring expenses (e.g. rent).
2. **Move-in checklist** — a shared checklist of move-in tasks (utilities setup,
   furniture, etc.), organized by category, some items shared/some personal,
   with cost tracking. Completing a costed item can spin off an expense split.
3. **Utilities tracker** — track a shared electricity meter with a "free units"
   threshold (200 units, India-specific "Gruha Jyothi" scheme), log monthly
   readings, see a usage gauge, near-limit alerts, month-over-month history.
4. **Grocery list** — a shared shopping list with categories and "recurring"
   items that reset instead of delete when checked off.
5. **Personal tab (private)** — a private per-user log, currently used for
   weight tracking with a line chart and protein-intake tips. Explicitly NOT
   visible to roommates — this is a private data guarantee, not just a UI
   default.
6. **Household setup** — create a household (get a 6-character invite code) or
   join one via code. Households have 2–6 members (flexible, default 3 — never
   assume exactly 3).
7. **Notifications** — local reminders for rent due, bill entry, settlements,
   grocery restock.
8. **Settings** — profile edit, notification toggles, light/dark/system theme,
   household info + invite-code sharing, leave household.

## Screens that exist today (need design treatment)

- Auth (combined login/signup, email+password)
- Household setup (create vs. join, tabbed)
- Home dashboard (balance hero card, upcoming rent/electricity, checklist
  progress, quick-add FAB, shortcut cards to each module)
- Expenses: Add Expense (with 4 split-type modes), Expenses List (activity feed
  + filters), Expense Detail, Balances/Settle-up, Monthly Summary, Recurring
  templates list
- Checklist: list (Shared/My-items toggle, category sections with progress
  bars), item detail/edit
- Utilities: main screen (circular/linear gauge for units used vs. 200 free
  units, current bill, history), Log Utility Reading
- Grocery: single list screen with categories, checkboxes, recurring items
- Personal: weight chart (SVG line chart) + history + tips, Add Weight entry
- Settings: profile, notifications, theme picker, household card, leave/logout

## Current visual system (starting point — feel free to propose changes)

- **Single accent color**: indigo `#4F46E5` (light mode) / `#6366F1` (dark mode)
  — used for buttons, active states, FAB, links. No secondary brand color today.
- **Light palette**: background `#F7F8FA`, cards `#FFFFFF`, borders `#E5E7EB`,
  text `#111827` / muted `#6B7280` / faint `#9CA3AF`.
- **Dark palette**: background `#0B0F19`, cards `#151A27`, borders `#252B3B`,
  text `#F3F4F6` / muted `#9CA3AF`.
- **Semantic colors**: success (green), danger (red), warning (amber) — each
  with a "soft" tint variant for badge/background use, in both light & dark.
- **Spacing scale**: 4 / 8 / 12 / 16 / 24 / 32 (xs→xxl).
- **Radius scale**: 8 / 12 / 16 / 24 / pill(999).
- **Type scale**: 12 / 14 / 16 / 18 / 22 / 28 / 34px, no custom font yet
  (system font).
- **Existing UI primitives**: Screen, Card, AppText (variant-based), Button,
  Input, Avatar (initials-based, color-seeded per user), ProgressBar, Divider,
  EmptyState, Loading, Chip. No component library (no NativeWind/Paper) — fully
  hand-rolled.
- **Currency**: Indian Rupees only, Indian digit grouping (₹1,50,000 not
  ₹150,000).
- Full light/dark mode support is required (system-linked + manual override).

## What I want from you

1. A **cohesive design direction / mood**: is the current "clean fintech
   indigo" approach right for a roommate-money-and-chores app, or would
   something warmer/friendlier serve better given it's about shared living,
   not just money? Give me 2-3 directions with a clear recommendation.
2. A **refined color system**: keep or evolve the accent, propose any
   secondary/tertiary colors needed (e.g. for utilities vs. expenses vs.
   checklist to feel visually distinct), confirm the semantic colors work in
   both themes, and check contrast/accessibility.
3. **Typography**: recommend a type pairing (or confirm system font is fine)
   and a refined scale if the current one is too sparse/dense.
4. **Screen-by-screen direction** for the list above: for each, describe the
   ideal layout, visual hierarchy, and any "delight" details (e.g. how should
   the balance hero on Home feel? how should the utilities gauge look — circular
   dial vs. bar? how should the expense split UI make 4 modes feel simple not
   overwhelming?).
5. **Component refinements**: anything you'd change about Card, Button, Chip,
   ProgressBar, EmptyState to feel more polished/branded rather than generic.
6. **Iconography**: currently using Ionicons (from @expo/vector-icons) —
   recommend a consistent icon style/weight, and flag any icons worth
   customizing/illustrating instead of using a stock icon.
7. Anything **India-specific** worth leaning into visually (currency, the
   "Gruha Jyothi" 200-unit electricity scheme, common flat-sharing culture) —
   or should it stay generic/global?

Please be concrete and opinionated — give specific hex values, spacing
decisions, and layout descriptions I can hand directly to a developer, not just
general design principles.
