# Design system — tokens and contrast

Tokens live in `src/styles/index.css` (CSS variables) and are mapped to Tailwind names in `tailwind.config.js`.
Change a colour there and both themes update everywhere.

| Token | Tailwind | Light | Dark |
| --- | --- | --- | --- |
| bg | `bg-bg` | #F7F4EC | #111111 |
| surface | `bg-surface/40` | #D9D4C8 | #2B2B2B |
| text | `text-ink` | #2B2B2B | #F7F4EC |
| muted | `text-muted` | #5C5952 | #B5B0A5 |
| accent | `bg-accent` | #4E5548 olive | #C5A46D gold |
| on-accent | `text-on-accent` | #F7F4EC | #111111 |
| highlight | `bg-gold` | #C5A46D (decoration only) | #C5A46D |
| highlight-text | `text-gold-text` | #8A6A33 | #C5A46D |
| border | `border-line/10` | charcoal | off-white |

## Measured contrast (WCAG AA = 4.5:1 for body text)

| Pair | Ratio | Result |
| --- | --- | --- |
| Charcoal on off-white | 12.9 | Pass |
| Muted #5C5952 on off-white | 6.4 | Pass |
| Olive on off-white | 7.0 | Pass |
| Off-white on olive button | 7.0 | Pass |
| Gold #C5A46D on off-white | 2.2 | **Fail** — decoration only |
| Deep gold #8A6A33 on off-white | 4.6 | Pass |
| Deep gold #8A6A33 on stone card | 4.0 | Large text only (18 px+ bold or 24 px+) |
| Off-white on black | 17.2 | Pass |
| Gold on black | 8.0 | Pass |
| Muted #B5B0A5 on charcoal | 6.6 | Pass |

## Typography

Fraunces (display serif: screen titles, greetings, editorial headings) and Manrope (interface sans: body, labels, buttons),
both variable fonts, self-hosted via `@fontsource-variable` so they work offline and send nothing to Google.
Labels and the wordmark use uppercase with 0.18em tracking. Inputs stay at 16 px or larger to stop iPhone zoom.
Replace with official brand fonts if Yzelle Active adopts different ones.
