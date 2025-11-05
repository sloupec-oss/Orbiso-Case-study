# Orbiso – Library-agnostic demo platformy

> **Verze:** v2 (podle technické dokumentace)
> **Jazyk UI:** cs-CZ
> **A11y:** WCAG 2.2 AA
> **Framework:** React 18 + TypeScript + Vite
> **State:** Zustand

## 📁 Struktura projektu

```
orbiso/
├── src/
│   ├── components/        # Headless komponenty (Část 2 & 3)
│   ├── data/
│   │   └── seed.ts        # Seed data podle §21
│   ├── i18n/
│   │   └── cs-CZ.ts       # České texty podle §22
│   ├── store/
│   │   └── useStore.ts    # Zustand store + logika
│   ├── styles/
│   │   └── tokens.css     # Design tokens (§0)
│   ├── types/
│   │   └── index.ts       # TypeScript typy (§4)
│   ├── App.tsx            # Main app
│   └── main.tsx
├── package.json
└── README.md
```

## 🚀 Spuštění

```bash
# Instalace
npm install

# Dev server
npm run dev

# Build
npm run build
```

## ✅ Část 1 - HOTOVO

### Co je implementováno:

1. **Design System** (`src/styles/tokens.css`)
   - CSS proměnné podle §0
   - Barvy, spacing (4px base), border-radius, shadows
   - Timeline states (empty/planned/in_progress/done/late/blocked)
   - A11y: focus ring, kontrast 4.5:1, prefers-reduced-motion

2. **TypeScript typy** (`src/types/index.ts`)
   - Kompletní typy podle §4
   - Content blocks (9 typů)
   - RequiredBlockSlot (sjednocené required_block_types)
   - Task, Module, Timeline, ActionItem, Activity, KPI

3. **Seed data** (`src/data/seed.ts`)
   - 2 moduly (KBT pro pacienty, Mindfulness základ)
   - 8 úkolů s required_slots
   - Timelines (týdenní + úkolové)
   - Action items, Steps, KPI bindings
   - Activity events

4. **Zustand Store** (`src/store/useStore.ts`)
   - Normalizovaný state (entities: users/tasks/modules)
   - Akce: uploadToSlot, updateTaskState, recomputeTask, recomputeModule
   - Logika výpočtů podle §5 (progress, action items)
   - KPI výpočty podle §8

5. **I18n** (`src/i18n/cs-CZ.ts`)
   - České texty podle §22
   - Helper `t(key, params)` pro interpolaci

6. **Demo App** (`src/App.tsx`)
   - Základní UI s modulem KBT
   - Seznam úkolů s progress bary
   - Library-agnostic inline styly (CSS variables)

## 🔄 Část 2 - TODO

Komponenty pro obrazovku A (Module Progress Timeline):
- SegmentedTimeline (S1)
- MilestoneBadge
- ActionItemsPanel (S2)
- VerticalStepper (S3)
- Timeline (S8)
- TaskCard s upload sloty

## 🔄 Část 3 - TODO

Welcome Dashboard + KPI:
- WelcomeHeader
- 6× KPI mini cards (pie charts)
- TieredMeter (S7)
- ActivityFeed
- ShortcutCards

## 📖 Dokumentace

Projekt vychází z **Orbiso - Technická dokumentace v2 (library-agnostic)**.

Klíčové principy:
- **Library-agnostic:** Komponenty jako headless (pouze props/eventy), rendering přes sloty
- **A11y first:** role/aria, klávesnice, focus ring, live regions
- **No-error demo:** žádné chybové bannery, pouze neutrální stavy

## 🎯 Status

- [x] Část 1: Inicializace + Design System + Data + Store
- [ ] Část 2: Module Progress Timeline komponenty
- [ ] Část 3: Welcome Dashboard + KPI karty
