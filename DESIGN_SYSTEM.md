# Grassroots Radar Design System Specification (2026)

## 1. Design Direction & Philosophy
**Restrained Depth + Confident Typography + Purposeful Motion.**

Grassroots Radar is built dark-mode-first to create an authoritative broadcast sports aesthetic. Every visual choice prioritizes functional scouting speed: high-contrast typography, modular bento grids for dense data, responsive glass navigation surfaces, and a single vivid electric green accent (`#00ff88`) reserved for primary actions, live states, and verified indicators.

---

## 2. Design Tokens

### Color Palette

| Token | Hex / HSL | Usage |
|---|---|---|
| `--color-canvas` | `#060609` | Global root page background |
| `--color-surface-1` | `#0e0e16` | Primary card background |
| `--color-surface-2` | `#151522` | Elevated card & input background |
| `--color-surface-3` | `#1e1e2e` | Interactive hover states & pill tags |
| `--color-accent` | `#00ff88` | Primary CTA, live telemetry, verified status |
| `--color-accent-glow` | `rgba(0, 255, 136, 0.25)` | Focus rings & active radar markers |
| `--color-cyan-radar` | `#00d0ff` | Telemetry secondary series & video stats |
| `--color-amber-signal`| `#ffb020` | Percentile rankings & alerts |
| `--color-crimson` | `#ff4646` | Error states & critical exceptions |

### Typography Scale

- **Display**: `'Rajdhani', sans-serif` (Weights: 600, 700, 800) — Used for headers, hero athlete titles, big numeric telemetry metrics, and primary buttons.
- **Body**: `'Outfit', sans-serif` (Weights: 400, 500, 600, 700) — Used for labels, body paragraphs, and data descriptions.
- **Mono / Data**: `'Space Grotesk', monospace` (Weights: 600, 700) — Used for badge tags, timestamps, coordinates, and system codes.

### Radius & Border Rules

- **Cards & Modals**: `rounded-2xl` (16px – 20px)
- **Buttons & Inputs**: `rounded-xl` (10px – 12px)
- **Badges & Pills**: `rounded-full` (9999px)
- **Borders**: `1px solid rgba(255, 255, 255, 0.08)` (Neutral) / `1px solid rgba(0, 255, 136, 0.3)` (Active)

---

## 3. Surface Usage Rules: Glass vs. Solid

> [!IMPORTANT]
> **Glass/Translucency (`backdrop-blur-xl`) is reserved strictly for secondary overlay surfaces.** Never use glass as a global background treatment or on deep nested lists where text contrast could degrade.

- **Use Glass On**:
  - Global Top Navigation Bar (`Navbar.jsx`)
  - AI Copilot Drawer (`CopilotDrawer.jsx`)
  - Notification Center Drawer
  - Command Palette (`CommandPalette.jsx`)
  - Modals & Dropdown popovers
- **Use Solid Surfaces (`#0e0e16`) On**:
  - Bento data cards & stat blocks
  - ApexCharts containers
  - Video reel cards
  - Form input elements

---

## 4. Codified Motion Catalogue (`src/motion/variants.js`)

All animated components must consume named variants from `src/motion/variants.js`:

1. `pageVariants`: Fluid page transition on route changes (Fade + 8px Y slide over `0.25s`).
2. `cardHoverVariants`: GPU-friendly scale `1.012` and `-3px` Y lift with subtle green drop shadow.
3. `buttonTapVariants`: Micro-spring scale `0.97` tap feedback.
4. `staggerContainer` & `staggerItem`: List/Grid cascade reveal (`0.05s` child stagger).
5. `drawerVariants`: Spring slide-in from right edge (`damping: 28, stiffness: 280`).
6. `modalContentVariants`: Scale `0.95` to `1.0` zoom with fade.

### Reduced Motion Compliance
The application respects `prefers-reduced-motion: reduce` at both CSS level and React level, eliminating transforms and swapping motion for instantaneous 0.01ms transitions.

---

## 5. UI Primitives Library (`src/components/ui/`)

- `<Button variant="primary|secondary|outline|ghost|glass|danger" size="sm|md|lg" loading={bool} icon={Icon} />`
- `<Card variant="solid|glass|glow|outline" hover={bool} />`
- `<Input label="string" icon={Icon} error="string" />`
- `<Select label="string" options={[{label, value}]} />`
- `<Badge variant="accent|cyan|amber|red|neutral" dot={bool} icon={Icon} />`
- `<Skeleton type="card|hero|text|avatar|chart" count={number} />`
- `<Modal isOpen={bool} onClose={fn} title="string" subtitle="string" />`

---

## 6. Accessibility & WCAG AA+ Checklist

- **Contrast**: All text elements on glass and solid backgrounds maintain at least **4.5:1** contrast ratio (verified with white `#ffffff` and light gray `#a0a0b2` on `#0e0e16` surfaces).
- **Keyboard Navigation**: Full `Tab` / `Shift+Tab` flow across inputs, buttons, and drawers with visible focus indicators.
- **Focus Rings**: Styled with `#00ff88` halo glow (`focus:shadow-[0_0_16px_rgba(0,255,136,0.25)]`).
