# Grassroots Radar - Frontend OS & Intel Platform

This is the React 19 + Vite 8 frontend application for **Grassroots Radar**, a sports recruitment and telemetry platform. It provides specialized dashboards for both **Athletes** ("Athlete OS") and **Scouts** ("Scout Operations Ecosystem") wired to the real Spring Boot backend.

---

## 🎨 2026 Modern Sports Design System

The platform is designed dark-mode-first with high-contrast typography, restrained liquid glass surfaces, and a single vivid electric green accent (`#00ff88`).

For full design specifications, see [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

### 1. UI Primitives Library (`src/components/ui/`)
Built once, styled with design tokens, and reused across all pages:
- **`Button`**: Variants (`primary`, `secondary`, `outline`, `ghost`, `glass`, `danger`), sizes (`sm`, `md`, `lg`), loading spinner, `framer-motion` tap feedback.
- **`Card`**: Bento-compatible container with solid, glass, and glowing highlight variants.
- **`Input` / `Select`**: Token-styled input controls with integrated floating icons and focus glows.
- **`Badge`**: Status indicators (`accent`, `cyan`, `amber`, `red`, `neutral`) with optional glowing pulse dots.
- **`Skeleton`**: Shimmer placeholders (`card`, `hero`, `text`, `avatar`, `chart`) for zero-layout-shift loading.
- **`Modal`**: Keyboard-accessible dialog with backdrop blur and ESC dismiss.

### 2. Codified Motion System (`src/motion/variants.js`)
All animations are codified in a shared variant catalogue using GPU-accelerated transforms (`transform`, `opacity`):
- `pageVariants`: Fluid route transitions.
- `cardHoverVariants`: Subtle lift and green ambient glow on hover.
- `staggerContainer` / `staggerItem`: Cascading reveal for bento grids and lists.
- `drawerVariants`: Spring slide-in for notification and AI copilot panels.
- **Reduced Motion**: Full compliance with `prefers-reduced-motion: reduce`.

### 3. AI Scout Copilot Panel (`src/components/CopilotDrawer.jsx`)
- Built with the **AI-Transparent Interface pattern**: all generated responses include an expandable **"Based on: X verified records"** attribution strip detailing specific athletes and match metrics used.
- Interactive suggested prompt chips and streaming message feedback.

### 4. Tactical Leaflet Map (`src/components/TacticalMap.jsx`)
- Dark CartoDB tile layer with custom pulsating neon SVG radar pins.
- Location-based discovery showing verified athlete coordinates across the national scouting grid.

---

## 🚀 Local Development Setup

### 1. Requirements
Ensure you have **Node.js (v18+)** installed.

### 2. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

```env
# Spring Boot Backend REST / STOMP API
VITE_API_BASE_URL=http://localhost:8080

# Google OAuth2 Client ID (Optional)
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### 3. Install Dependencies & Run
```bash
npm install
npm run dev
```
The application runs on `http://localhost:5173`.

### 4. Build & Lint
```bash
npm run lint
npm run build
```
