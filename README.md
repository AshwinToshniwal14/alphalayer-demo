# AlphaLayer - Prototype (Daylight Premium)

A working, click-through HTML/CSS/JS prototype of the AlphaLayer app, for live conversations
with mentors, partners, and prospective clients. No build step - it opens in any browser.

## View it

```bash
open design/app.html       # the interactive prototype (start at the splash)
open design/index.html     # gallery: thumbnails + "play the full flow" launcher
```

Best in Chrome. Fonts (General Sans, JetBrains Mono) load from CDN, so the first view needs
internet; offline it falls back to system fonts and still reads correctly.

## What changed from the first pass

The first prototype used a calm navy/gold/serif "editorial restraint" look (close to a legacy
broker). This is a complete rehaul to **"Daylight Premium"** for the real target customer:
aspirational Gen-Z / millennial Indians with new-age money (50L+ income, 50L+ long-only
portfolio). Warm cream surfaces, soft depth, electric-indigo + fresh-green accents, friendly
General Sans + mono numbers, and bouncy, transitions.dev-style motion. Benchmarked against
Fi, Jupiter, Revolut, and premium wealth apps.

## Architecture

A single interactive app (`app.html`) holds every screen as a `<section class="screen">`.
`assets/app.js` is a tiny framework-free router: it shows one screen at a time with push/pop
transitions, and drives bottom sheets, multi-step forms, count-ups, scroll reveals, toggles,
the tab bar, and the education carousel - all via `data-` attributes. `app.html#screen-id`
deep-links to any screen (the gallery uses this).

```
design/
  index.html          # gallery / launcher
  app.html            # THE prototype (all screens)
  assets/
    tokens.css        # Daylight Premium design tokens
    base.css          # reset, fonts, device frame, screen router, motion keyframes
    components.css    # cards, buttons, meter, tabbar, sheets, forms, charts, timeline...
    app.js            # router + interactions
  README.md
```

## Motion

transitions.dev-inspired, all CSS + light JS: screen push/pop with spring easing, staggered
card reveals on enter (`--i` index), hero number count-ups, animated Drawdown Meter fill,
spring bottom sheets, multi-step form slides with animated progress, skeleton shimmer, toggle
and check micro-interactions, and a sliding tab bar.

## Screens (full product flow)

- **Onboarding:** splash, education carousel, mobile, OTP, PAN
- **Connect & transfer (critical):** AA discovery, AA consent, bring-your-holdings intro,
  choose holdings, transfer method, CDSL authorize, live transfer status tracker, transferred
- **Risk & suitability:** multi-step risk questionnaire, profile result (system-gated tier)
- **Select & subscribe:** risk-tiered marketplace, strategy detail (model-portfolio format with
  benchmark + honest negatives), risk disclosure, subscribe + approval consent, pledge, cash
  check, CDSL pledge, execution consent, activation
- **Home, reporting & reconciliation:** home dashboard, strategy live detail, reports hub,
  daily disclosure, monthly statement, trade-level reconciliation
- **RM, alerts & account:** RM chat + schedule call, alerts, drawdown-breach alert detail,
  portfolio, account/profile
- **Design system:** components showcase

## Honesty-first (carried over, non-negotiable)

No advertised yield or drawdown guarantee; every figure net of brokerage and benchmarked;
risk disclosure before subscribing; "In Recovery" shown, not hidden; honest negatives in the
charts and tables; the Drawdown Meter on most surfaces. No banned phrases
(guaranteed/assured/expected/projected/safe/risk-free/outperform) and no AI-tell punctuation.

## Notes

- All numbers are illustrative. Provider "Helios Algo" and the partner broker are placeholders.
- The transfer tracker has a "View as complete (demo)" button to advance the flow in a demo.
- This is a design prototype, not production code.
