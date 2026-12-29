---
name: "Docs Fajar"
description: "Documentation design system cloned from a reference documentation site: light-first, one orange signal, warm-tinted neutrals, Manrope plus IBM Plex Mono."
colors:
  primary: "#FF8A00"
  primary-text: "#A84300"
  primary-hover: "#DE6C00"
  primary-muted: "#9B5950"
  primary-strong: "#271917"
  primary-ink: "#1D1D1D"
  surface: "#FFFFFF"
  surface-raised: "#FFF2F0"
  foreground: "#271917"
  text-body: "#9B5950"
  text-secondary: "#9B5950"
  border: "#FFC9C0"
  header-background: "#D10000"
  info: "#22A3B3"
  info-soft: "#E7F3F5"
  info-ink: "#1D1D20"
  warning: "#FF8A00"
  warning-ink: "#1D1D1D"
  danger: "#80004D"
  success: "#22A3B3"
  mono-surface: "#FFF2F0"
typography:
  headline: { fontFamily: "Manrope, sans-serif", fontSize: "36px", fontWeight: 700 }
  body: { fontFamily: "Manrope, sans-serif", fontSize: "18px", fontWeight: 400, lineHeight: "28px" }
  label: { fontFamily: "Manrope, sans-serif", fontSize: "14px", fontWeight: 500 }
  mono: { fontFamily: "IBM Plex Mono, monospace", fontWeight: 400 }
rounded:
  sm: "6px"
  md: "12px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.primary-ink}", rounded: "{rounded.md}", padding: "8px 16px" }
  button-primary-hover: { backgroundColor: "{colors.primary-hover}", textColor: "{colors.primary-ink}", rounded: "{rounded.md}", padding: "8px 16px" }
  button-secondary: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.foreground}", rounded: "{rounded.md}", padding: "8px 16px" }
  search-field: { backgroundColor: "{colors.surface-raised}", rounded: "{rounded.md}", padding: "8px 12px" }
  section-tab: { textColor: "{colors.text-body}", typography: "{typography.label}" }
  section-tab-active: { textColor: "{colors.primary-text}", typography: "{typography.label}" }
  sidebar-link: { textColor: "{colors.foreground}", typography: "{typography.label}" }
  sidebar-link-active: { textColor: "{colors.primary-text}", typography: "{typography.label}" }
  chip-tag: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.foreground}", rounded: "{rounded.sm}" }
  callout-info: { backgroundColor: "{colors.info-soft}", textColor: "{colors.info-ink}", rounded: "{rounded.md}" }
---

# Design System: Docs Fajar (reference system)

<!-- impeccable:design-map -->
Name: Docs Fajar
Colors: primary #FF8A00, primary-text #A84300, primary-hover #DE6C00, primary-muted #9B5950, primary-strong #271917, primary-ink #1D1D1D, surface #FFFFFF, surface-raised #FFF2F0, foreground #271917, text-body #9B5950, text-secondary #9B5950 (+10 more in the frontmatter)
Spacing: sm 8px, md 16px, lg 24px, xl 32px
Radius: sm 6px, md 12px
North Star: "The Signal in the Light"
Rules:
- The One Signal Rule. Signal Orange appears on at most a few affordances per screen: the
- The Warm Neutral Rule. Every neutral is tinted toward red and amber.
- The Light-First Rule. Light is the default and the mode this system is specified in.
- The Two-Track Type Rule. Prose stays in Manrope; anything a user might copy (a field name, a
- The Flat-By-Default Rule. Surfaces are flat at rest.
Elevation:
- Hairline: 0 1px 0 rgb(28 29 30 / 0.02)
- Ambient-low: rest state on buttons, inputs, cards.
- Ambient-high: hover and focus, paired with translateY(-1px) and a primary focus ring.
Don't:
- Don't paint large surfaces in Signal Orange: the accent marks state, it does not decorate.
- Don't stack gradients, glass, glow, or grain; the only gradient is the header veil and
- Don't use pill-shaped buttons or cards; pills are not part of this form language.
- Don't clone the earlier reference's light-first cyan system, Montserrat, or blue-grey
- Don't swap Manrope for Montserrat or use Manrope as the monospace face.
- Don't put statistics, testimonials, or compliance claims on the surface without a real
- Don't ship a nav item, tab, button, or search field without a real destination or
Do:
- Do use Signal Orange on the primary action, the active tab, and the active sidebar item,
- Do write text on orange in On-signal Ink #1D1D1D (7.1:1); never white on orange.
- Do keep neutrals warm: borders #FFC9C0, body #9B5950, headings #271917 on Paper #FFFFFF.
- Do set every technical string in IBM Plex Mono.
- Do ship the complete dark scale beside the light default; verify both, not one.
- Do end articles with the feedback widget and a "Last updated" line, and give every code
- Do collapse header actions into a More menu, hide the header search, and swap the sidebar
Components (11): Buttons, Search Field, Section Tabs, Version Selector, Sidebar Tree, Module Cards, Chips, Callouts, Code Blocks, Reading Aids, Course UI (LMS)
Map: public/logo.svg
Map: public/favicon.svg
Map: public/favicon.ico
Map: public/apple-touch-icon.png
Map: public/og-image.png
Full: .impeccable/design-full.md (read a section when you need its detail)
