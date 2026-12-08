---
name: Chessigma Desktop
description: A quiet chess review workspace with a sage board and clear move notation.
colors:
  primary: "#c2dca8"
  background: "#171c19"
  surface: "#1e2520"
  text: "#e8ece4"
  muted: "#a2ada2"
  divider: "#303930"
  brilliant: "#62c7bd"
  blunder: "#df7b76"
typography:
  headline:
    fontFamily: "Open Sans, sans-serif"
    fontSize: "27px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-1px"
  body:
    fontFamily: "Open Sans, sans-serif"
    fontSize: "13px"
    fontWeight: 400
rounded:
  control: "6px"
  report: "9px"
spacing:
  compact: "8px"
  group: "14px"
  section: "28px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#21301b"
    rounded: "{rounded.control}"
    padding: "13px 21px"
---

# Design System: Chessigma

## Overview

A desktop analysis workbench. The chessboard is the central artifact; the report sits beside it, with the local library always reachable. Dark green surfaces and a familiar sage chessboard support extended review. These are implementation decisions, not user-specified brand constraints.

## Colors

The pale green primary accent marks actions, active navigation, and engine readiness. Warm neutral text differentiates principal content from supporting metadata. Move-grade colors carry consistent semantic meaning across the board, move list, report, and key moments. A grade always also has text or chess notation.

## Typography

Open Sans is bundled locally as a variable font. Page headlines use a moderate semibold scale; operational copy remains compact. Move scores use tabular figures. Monospace is reserved for PGN input and commands. Small metadata in dense desktop tables remains secondary to player names and move choices.

## Layout

A fixed-height application header and a library sidebar frame the workspace. The sidebar narrows at smaller desktop widths. The board and report remain in two columns down to the native minimum width of 1,080 pixels; the document scrolls vertically when needed. A single shared import dialog handles both public downloads and local PGNs. Native file dialogs handle files and exports.

## Elevation & Depth

Tonal surfaces and fine borders define most boundaries. The import dialog and transient notification use offset, softly blurred shadows. Board pieces use subtle shadows; no decorative texture is applied.

## Shapes

Controls have small rounded corners; report containers are slightly softer. Chess squares are exact and flat. Circular move badges encode chess annotations and retain the same colors everywhere.

## Components

Primary actions use pale green with dark text. Secondary actions use fine outlines and quiet surfaces. Search and PGN inputs have visible borders and bright focus states. Active tabs use a thin underline; selected games use a tinted surface. Move navigation supports buttons and arrow keys. Engine recommendations render as a clickable line and an arrow from the position before the selected move.

## Do's and Don'ts

- Do retain the board's stable square geometry and visible coordinates.
- Do label sample games and heuristic classifications explicitly.
- Do show loading, cancellation, and import failures in the same visual system.
- Don't imply that cached results or local engine status require a cloud service.
- Don't communicate move quality through color alone.
