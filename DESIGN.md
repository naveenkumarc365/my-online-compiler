---
name: Snippet Practice Workspace
description: A focused browser workspace for saving and revisiting JavaScript practice.
colors:
  background: "#0c111b"
  surface: "#141e2c"
  surface-raised: "#1d2a3d"
  line: "#34465e"
  text: "#f1f5fb"
  muted: "#99a9c0"
  accent: "#78a6ff"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(30px, 3.3vw, 43px)"
    fontWeight: 600
    lineHeight: 1.13
    letterSpacing: "-1.9px"
  body:
    fontFamily: "DM Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
  label-mono:
    fontFamily: "DM Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "9px"
    fontWeight: 500
    letterSpacing: "1.35px"
  editor-code:
    fontFamily: "JetBrains Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "14px"
    lineHeight: "23px"
rounded:
  xs: "3px"
  sm: "5px"
  md: "6px"
  action: "7px"
  lg: "9px"
  xl: "11px"
  avatar: "50%"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "23px"
components:
  primary-action:
    backgroundColor: "{colors.accent}"
    textColor: "#101826"
    rounded: "{rounded.action}"
    padding: "10px 10px"
  run-action:
    backgroundColor: "{colors.accent}"
    textColor: "#101826"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "29px"
---

# Design System: Snippet Practice Workspace

## Overview

**Creative North Star: "The Focused Debugging Bench"**

The interface is a compact personal work surface for solving, testing, and revisiting coding problems. Its character comes from the combination of a saved snippet library, a central code editor, and an immediately visible console. The chrome stays quiet so the code and its feedback remain the practical center of attention.

The mood is focused, precise, and quietly encouraging. Midnight blue surfaces give the workspace a steady base; signal blue cues identify primary actions and active states. Controls are crisp and compact, with restrained tonal layering instead of decorative depth.

**Key Characteristics:**
- A three-part desktop workbench: library, editor, and output.
- Midnight blue surfaces with signal blue reserved for primary actions and selection cues.
- Sans-serif interface text with monospaced code, console output, and utility labels.
- Tight control shapes, fine dividers, and limited shadow use.

## Colors

The palette uses deep ink blue for the canvas, layered blue-slate working surfaces, cool blue-gray text, and a clear cobalt action color.

### Primary
- **Signal Blue** (#78a6ff): Primary create and run actions, active indicators, and focused utility marks.

### Neutral
- **Ink Canvas** (#0c111b): The app shell and deepest background.
- **Blue Slate Panel** (#141e2c): Sidebar and persistent chrome surfaces.
- **Raised Blue Slate** (#1d2a3d): Slightly lifted interface surfaces such as cards and console details.
- **Steel Divider** (#34465e): Main hairline separators between work areas.
- **Interface Text** (#f1f5fb): Default foreground for readable content.
- **Quiet Blue Gray** (#99a9c0): Secondary labels and supporting copy.

### Named Rules
**The Signal Blue Action Rule.** Use cobalt blue for primary actions and small active-state cues; keep large work surfaces in layered ink and blue slate.

## Typography

**Display / Body / Label-Mono Fonts:** Manrope for prominent brand and sign-in headings; DM Sans for interface copy; DM Mono for compact labels and console text. Monaco's editor uses a JetBrains Mono-first stack.

### Hierarchy
- **Display** (Manrope, 600, clamp(30px, 3.3vw, 43px), 1.13 line-height, -1.9px tracking): Sign-in headline.
- **Brand** (Manrope, 800, 18px, -0.8px tracking): Product wordmark.
- **Body** (DM Sans, 400, 16px base; most interface copy is 9–13px): Navigation, controls, and supporting text.
- **Label-Mono** (DM Mono, 500, 9px, 1.35px tracking): Eyebrows and small section labels.
- **Editor Code** (JetBrains Mono first, 14px, 23px line-height): JavaScript editor. The console uses DM Mono at 11px with 1.55 line-height.

## Layout

The desktop workspace fills the viewport below a 62px top bar and uses three columns: a 246px snippet library, a flexible editor, and a flexible output panel. At widths below 980px, the library narrows to 212px and the editor/output tracks tighten. At 760px and below, the library becomes a horizontally scrolling snippet strip, the editor and output stack vertically, and the output follows the editor.

The interface is dense by design: 51px editor and console toolbars, 25px editor status bar, 29px app footer, and compact 6–16px interior gaps. Keep the source/editor and output visible together at desktop widths. On small screens, retain a direct path from the selected snippet to the editor, then to its output.

## Elevation & Depth

The workbench is primarily flat. Separate areas with tonal shifts and 1px borders instead of stacking heavy shadows. A small blue-tinted shadow lifts the primary create action; the setup popover and sign-in illustration receive deeper shadows because they sit above the workspace.

**Shadow Vocabulary**
- Primary action: `0 3px 15px rgba(120, 166, 255, 0.12)`.
- Setup popover: `0 18px 50px rgba(0, 0, 0, 0.53)`.
- Sign-in code card: `0 32px 100px rgba(0, 0, 0, 0.47)` plus a restrained blue ambient glow.

**The Border Before Shadow Rule.** In the editor workbench, use the blue-slate surface steps and thin dividers to define structure; reserve stronger elevation for floating UI.

## Shapes

Controls use compact, lightly rounded rectangles: 5px on the run button and language chip, 6px on fields and keyboard hints, and 7px on the main create action. Cards and popovers reach 9–11px. Avatars are circular. Borders stay thin and blue-gray, with signal blue used for focus and selected states.

## Components

**Primary Actions.** The “New snippet” action and “Run” button use a signal blue fill with dark text. The create action is slightly taller and has a 7px radius; Run is compact at 29px high with a 5px radius. Disabled Run darkens into a muted blue surface and uses a progress cursor.

**Snippet Navigation.** Rows are full-width, low-profile controls with a file icon, title, and quiet date. Hover uses a slightly lighter blue slate; the active row receives a muted navy surface, blue icon, and small blue marker.

**Editor Toolbar.** A 51px strip frames the breadcrumb, editable snippet title, language chip, download, and delete actions. Use quiet gray for the trail and icons; keep the filename brighter and semibold. Destructive color appears on hover only.

**Language Chip.** The JavaScript label is a small outlined chip with a yellow JS badge. It remains neutral so it does not compete with the signal blue primary actions.

**Console Panel.** The console has its own 51px heading, clear and run controls, scrollable monospace output, and a 29px runtime footer. Each entry uses a small leading glyph and timestamp; errors use coral, warnings use amber, and returned values use green.

**Inputs.** Search and sign-in fields use ink inset surfaces and thin blue-gray borders. Focus shifts the border toward signal blue and adds a subtle ring. Keep input labels compact and readable.

**Save State.** The top bar carries a compact status label. Saved state uses mint, active saving uses a small spinner, errors use coral, and preview-only state uses muted amber. Do not imply cloud durability while the app is disconnected.

**Sign-In Surface.** The sign-in view pairs a compact form with a code-card illustration. The form uses the same dark field language and signal blue submit action; the illustration may use one restrained ambient glow and a small floating autosave note.

## Do's and Don'ts

### Do:
- **Do** use `#78a6ff` for primary actions and small active cues against ink and blue-slate surfaces.
- **Do** separate the library, editor, and console with tonal surfaces and `#34465e` hairline borders.
- **Do** use DM Mono for dense utility labels and console output, while keeping interface copy in DM Sans.
- **Do** keep workbench controls compact, with 5–7px radii for buttons and fields.
- **Do** reserve strong shadows for popovers and the sign-in illustration.

### Don't:
- **Don't** flood large panels with signal blue; it is an action and state color.
- **Don't** add heavy shadows to the three workbench columns.
- **Don't** replace the crisp compact controls with oversized pill shapes.
- **Don't** let decorative sign-in treatment become the dominant language of the coding workspace.
