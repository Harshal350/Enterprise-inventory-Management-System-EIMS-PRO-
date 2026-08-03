---
name: Core Ledger
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#434655'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#943700'
  on-tertiary: '#ffffff'
  tertiary-container: '#bc4800'
  on-tertiary-container: '#ffede6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb596'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  mono-label:
    fontFamily: jetbrainsMono
    fontSize: 12px
    fontWeight: '450'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 24px
  gutter: 16px
  sidebar-width: 260px
  card-gap: 20px
---

## Brand & Style

This design system is built for high-utility enterprise environments where data density and clarity are paramount. The aesthetic is a refined B2B SaaS style, drawing inspiration from industry leaders like Linear and Stripe. It prioritizes functional minimalism over decorative flair, ensuring that the interface recedes to allow user data to take center stage.

The brand personality is professional, systematic, and reliable. It evokes a sense of organized efficiency through a disciplined 8px grid, generous use of whitespace within modular components, and a focus on high-contrast typography. The visual language avoids trends like glassmorphism or neomorphism in favor of a "flat-plus" approach: solid surfaces, subtle borders, and purposeful elevation.

## Colors

The palette is anchored by a "Professional Blue" primary accent, used sparingly for calls to action and active states to maintain focus. The foundation of the UI relies on a sophisticated range of Slates and Grays (Neutral) to define hierarchy without visual fatigue.

- **Primary (#2563EB):** Reserved for primary buttons, selection states, and critical progress indicators.
- **Surface & Backgrounds:** The main workspace uses a very light neutral (#F8FAFC), while sidebars and secondary panels use a slightly deeper tint to provide structural separation.
- **Semantic Colors:** Success, Warning, and Error colors follow standard industry conventions to ensure immediate recognition of system status and inventory alerts, maintaining WCAG AA compliance against both white and light-gray backgrounds.

## Typography

This design system utilizes **Inter** for all UI elements to take advantage of its exceptional legibility and systematic feel. For technical data such as SKUs, serial numbers, or quantities, **JetBrains Mono** is introduced as an auxiliary font to prevent character confusion.

- **Scale:** A tight scale is used to support data-heavy views. The default body size is 14px, with 13px used for secondary information in dense tables.
- **Contrast:** Headings use a semi-bold weight (600) and tighter letter-spacing to create a strong visual anchor.
- **Hierarchy:** Use `label-md` in all-caps or medium weight for table headers and section titles to distinguish metadata from user content.

## Layout & Spacing

The layout follows a **Fixed-Fluid hybrid model** optimized for desktop productivity. A fixed-width left sidebar (260px) handles global navigation, while the main content area utilizes a flexible grid that expands to fill the viewport.

- **The 8px Rule:** All margins, paddings, and component heights must be multiples of 8px (8, 16, 24, 32, 48, 64).
- **Modular Cards:** Content is organized into white cards with subtle borders. Cards should be grouped logically, using a 20px gap to create clear separation between different data sets.
- **Density:** In "List" or "Inventory" views, row heights are standardized to 40px or 48px to maximize information density without sacrificing touch/click targets.

## Elevation & Depth

This design system uses a **Tonal Layering** approach supplemented by functional shadows. 

1. **Level 0 (Background):** The base canvas (#F8FAFC). No shadow.
2. **Level 1 (Cards/Sidebar):** Pure white (#FFFFFF) surfaces. 1px solid border (#E2E8F0).
3. **Level 2 (Dropdowns/Modals):** Surfaces that sit above the UI. Use a "Soft Diffused" shadow: `0px 4px 12px rgba(0, 0, 0, 0.05)` and a slightly darker border.
4. **Interactive States:** Hovering over a clickable card or list item does not use a shadow; instead, it uses a subtle background tint change (#F1F5F9).

Avoid aggressive shadows or glows. Depth should be communicated primarily through borders and background contrast.

## Shapes

The shape language is "Soft-Professional." A consistent radius of 8px (Standard) is used for most UI components including buttons, input fields, and cards.

- **Small Components (Chips/Tags):** Use a 6px radius to maintain visual proportion.
- **Container Elements:** Large modal windows or major dashboard sections may use 12px (`rounded-lg`) to soften the overall appearance of the dense interface.
- **Buttons:** Never use pill-shapes; stick to the standard 8px rounded rectangle to maintain the architectural, grid-based aesthetic.

## Components

### Buttons
- **Primary:** Solid #2563EB background, white text. No gradient. 8px radius.
- **Secondary:** White background, 1px #E2E8F0 border, #1E293B text.
- **Tertiary/Ghost:** No border or background unless hovered. Use for low-priority actions in tables.

### Input Fields
- Height: 36px (Standard) or 40px (Large).
- Border: 1px solid #CBD5E1.
- Focus State: 1px solid #2563EB with a 2px soft blue outer glow (20% opacity).

### Inventory Cards
- White background, 1px border. 
- Header section separated by a subtle 1px horizontal line.
- Padding: 16px or 24px depending on content complexity.

### Status Chips
- **Success:** Light green background (10% opacity) with dark green text.
- **Warning:** Light amber background (10% opacity) with dark amber text.
- Neutral/Draft items use a light gray background with slate text.

### Data Tables
- Header: Sticky top, 12px medium weight text, #64748B color.
- Rows: 48px height, subtle hover state (#F8FAFC), 1px bottom border.
- Cell: Align numeric data to the right; text to the left. Use monospaced font for quantities.