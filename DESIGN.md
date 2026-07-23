# Design Brief

## Direction

Editorial Academic — a credible higher-education explainer-video studio whose visual language borrows from university press publications and institutional reports. Extended with a dense admin layer for institution, contact, project, communication, and campaign management.

## Tone

Refined, restrained, scholarly on public surfaces; operationally precise and information-dense in admin — serif display type paired with a clean humanist sans signals academic authority rather than startup hype.

## Differentiation

Fraunces serif headings on a near-white canvas with measured editorial composition and navy/blue accents — the look of a trusted campus partner, not a video generator. Admin surfaces inherit the same restraint but add a status-semantic color layer for pipelines, badges, and deadline alerts.

## Color Palette

| Token      | OKLCH (light)   | Role                          |
| ---------- | --------------- | ----------------------------- |
| background | 0.98 0.003 247  | Page canvas (#F8FAFC)         |
| foreground | 0.21 0.04 264   | Body text (#0F172A)           |
| card       | 1.0 0 0         | Elevated surfaces             |
| primary    | 0.32 0.08 257   | Navy brand, CTAs (#102A43)    |
| accent     | 0.55 0.19 256   | Blue highlights (#2563EB)     |
| muted      | 0.96 0.008 247  | Section bands, secondary text |
| muted-fg   | 0.45 0.03 256   | Supporting text (#475569)     |
| info       | 0.55 0.13 245   | In-progress pipeline states    |
| success    | 0.6 0.13 150    | Completed stages, sent status |
| warning    | 0.75 0.16 70    | Approaching deadlines         |
| destructive| 0.55 0.22 25    | Overdue, failed sends         |

## Admin Status Semantics

| Token            | OKLCH (light)  | Role                                  |
| ---------------- | -------------- | ------------------------------------- |
| stage-track      | 0.92 0.008 247 | Pipeline rail background              |
| stage-complete   | 0.32 0.08 257 | Completed pipeline nodes (navy)      |
| stage-current    | 0.55 0.19 256 | Active pipeline node (blue)           |
| stage-pending    | 0.88 0.01 247 | Future pipeline nodes                 |
| alert-urgent     | 0.55 0.22 25   | Overdue deadline badges               |
| alert-soon       | 0.75 0.16 70   | Within-7-day deadline badges         |
| alert-future     | 0.92 0.01 247  | Future deadline badges               |
| row-hover        | 0.97 0.012 257 | Table row hover tint                  |
| row-stripe       | 0.985 0.004 247| Alternating table row                |
| table-border     | 0.94 0.006 247 | Hairline table grid                   |
| admin-active     | 0.32 0.08 257  | Sidebar active nav fill (navy)        |

## Typography

- Display: Fraunces — hero, section headings, wordmark, admin page titles
- Body: Source Sans 3 — paragraphs, UI labels, navigation, table cells
- Mono: JetBrains Mono — admin metadata, IDs, timestamps, code-like tokens
- Scale: hero `text-5xl md:text-7xl font-semibold tracking-tight`, h2 `text-3xl md:text-5xl font-semibold tracking-tight`, label `text-sm font-semibold tracking-widest uppercase`, body `text-base md:text-lg`, table `text-sm`, table-meta `text-xs text-muted-foreground text-tabular`

## Elevation & Depth

Layered surfaces via alternating section backgrounds; soft navy-tinted shadows (`shadow-xs`, `shadow-subtle`, `shadow-elevated`) — no glows, no neon. Admin tables use hairline `table-border` only; cards retain `shadow-subtle` with `shadow-elevated` on hover.

## Structural Zones

| Zone          | Background                          | Border            | Notes                                  |
| ------------- | ----------------------------------- | ----------------- | -------------------------------------- |
| Header        | `bg-card`                           | `border-b`        | Sticky, wordmark + nav + CTA           |
| Content       | `bg-background` / `bg-muted/40` alt | —                 | Every other section uses muted band    |
| Footer        | `bg-primary` (navy)                 | —                 | Light text on navy, legal links        |
| Admin sidebar | `bg-sidebar`                        | `border-r`        | Fixed left rail, active = `bg-admin-active` |
| Admin content  | `bg-background`                     | —                 | List/detail split, table-dense         |
| Admin detail   | `bg-card`                           | `border-l`         | Right panel or routed page, `shadow-subtle` |

## Spacing & Rhythm

Public: section gaps `py-20 md:py-28`, container 1400px, `px-6 md:px-8`, `gap-6`/`gap-8` for card clusters. Admin: tighter `py-6 md:py-8`, sidebar width `w-64`, content `px-6`, table rows `py-3`, filter bar `gap-3`, detail panels `gap-6`.

## Component Patterns

- Buttons: primary `bg-primary text-primary-foreground rounded-md`, hover lifts to navy-tinted shadow; secondary outline `border-border text-foreground`
- Cards: `rounded-lg bg-card border shadow-subtle`, hover transitions to `shadow-elevated`
- Badges: `rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-widest uppercase` — status badges use `bg-{status}/10 text-{status}` tinted fills, not solid
- Pipeline: horizontal track `h-0.5 bg-stage-track`, nodes `h-2.5 w-2.5 rounded-full`, complete = `bg-stage-complete`, current = `bg-stage-current ring-2 ring-stage-current/30`, pending = `bg-stage-pending`
- Tables: `rounded-sm`, `border-table-border`, `row-stripe` alternating, `row-hover` on hover, `text-tabular` on numeric/date columns
- Filter bars: `bg-card border-b`, `gap-3`, inline selects + search input + clear button
- Deadline alerts: `bg-alert-{tier}/10 text-alert-{tier}-foreground border-l-2 border-alert-{tier}` callout strip; urgent tier uses `animate-pulse-soft` on the indicator dot only

## Motion

- Entrance: `animate-fade-up` 0.5s on hero/section reveal, staggered
- Hover: `transition-smooth` 0.3s on cards, buttons, links, table rows
- Stage advance: `animate-stage-advance` 0.3s on manual stage change confirmation
- Deadline urgent indicator: `animate-pulse-soft` 2s on the dot only, never the full badge
- Decorative: none — restrained, no ambient orbs or parallax

## Constraints

- No mention of ICP/blockchain/canisters/wallets/tokens/Internet Identity on public pages
- Public visitors never required to sign in; only /admin uses II
- AA+ contrast on all text including admin table cells and badge labels; navy/blue accents used sparingly
- No blog, no case-study detail pages with embedded players, no large video hosting
- No automated project stage transitions, no calendar integration
- Stage changes are manual only; deadlines are display-only alerts, not auto-triggers
- Newsletter consent enforcement and unsubscribe are functional, not decorative

## Signature Detail

Fraunces serif hero headings on a near-white canvas with a single navy/blue accent rule under each section label — the visual cadence of a university press. Admin surfaces extend this with a 13-stage pipeline rendered as a hairline navy/blue rail with tabular-numeric deadlines, preserving the scholarly restraint while delivering registrar-grade information density.
