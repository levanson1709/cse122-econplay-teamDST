# Changelog

## 2026-12-05 — Profile, registration and preview

- Added a shared account dropdown with avatar initials/photo and profile links; added profile editing for name, email, phone and avatar.
- Added student/teacher role cards; teacher registration now waits for admin approval and pending requests cannot log in through the demo flow.
- Removed the duplicate student “Tổng quan” navigation link while keeping Dashboard as the student landing page and personalizing its greeting.
- Added licensed Unsplash photography to the home, about, discovery, course and role dashboards.
- Made the discovery supply/demand chart respond to price changes with quantity markers, the current price line, market gap, equilibrium values and reset.
- Documented that roles, approval and profile persistence remain localStorage-only demonstrations without server-side security.

## 2026-12-05

- Loaded course curriculum and detailed lesson records from NFC-normalized JSON data instead of keeping a duplicate lesson array in the rendering module.
- Added an interactive SVG supply-and-demand activity with price and curve-shift controls, explanation of shortage/surplus/equilibrium, and reset behavior.
- Added validated calculation helpers for market quantities, equilibrium, CPI, inflation, unemployment and GDP.
- Updated course progress and lesson navigation to use the loaded data and documented current content coverage.
