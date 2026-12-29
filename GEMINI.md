# BobLabs Permanent UI/UX Design Rules

These rules apply by default to **every** new project, landing page, and redesign unless the user explicitly overrides them.

## 1. Motion-Driven, Visual-First Experience
- Default to **dynamic, motion-driven, visual-first UIs** powered by `framer-motion` (`useScroll`, `useTransform`, `layoutId`, `AnimatePresence`).
- Use real scroll-linked storytelling choreography and smooth interactive previews/journeys—**never** static card grids, cluttered button walls, or boxy generic Tailwind SaaS templates.
- Use shared `layoutId` transitions when switching modes, tabs, or views so the interface morphs smoothly instead of reloading or jumping.
- Add subtle magnetic/hover states, layered glassmorphic depth, and generous negative space.

## 2. Spacious, Mobile-First Layout (Zero Fixed Headers)
- **NO fixed or sticky top headers** consuming vertical space. Use a **minimal floating menu trigger** that opens a spacious animated drawer.
- Guarantee **zero horizontal scroll or screen bleed** on mobile (`overflow-x: clip` / `max-w-full`, responsive padding, fluid typography).
- Keep generous whitespace and calm pacing throughout every viewport.

## 3. High-Contrast Signature Palette
- Default to **high-contrast Deep Burgundy dark themes** (e.g., `#1C070E` → `#340B19` → `#4A1023` layered with crisp warm ivory `#F8F4F0` and restrained antique gold `#E5BE73` accents) or vibrant visual palettes over flat black/obsidian.

## 4. Plain, Human Language
- Use clear, calm, plain human language in **every** user-facing label, button, heading, and status note—no dense dev jargon or internal code names leaked to end users.

## 5. Reference-Site Adoption
- When a reference site is provided, adopt its **layout mechanics, pacing, and motion choreography**—not just its colors.
