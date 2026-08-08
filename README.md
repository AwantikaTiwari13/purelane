# Purelane — Shopify Theme

A custom Shopify Online Store 2.0 theme reproducing the Purelane homepage
prototype: a long-scroll, art-directed storefront for a plant-based homecare
brand selling into India.

## Status — complete

| Milestone | Scope | State |
|---|---|---|
| M0 | Scaffold | Complete |
| M1 | Design tokens, base stylesheet, self-hosted fonts | Complete |
| M2 | Ambience layer and JavaScript kernel | Complete |
| M3 | Core snippets | Complete |
| M4 | Chrome (header, ticker, footer, sticky CTA, mobile menu) | Complete |
| M5 | Hero | Complete |
| M6 | Product-backed sections (shelf, range, proof) | Complete |
| M7 | Bundle sections (rail, tiers, categories) | Complete |
| M8 | Editorial sections (ingredients, pillars, benefits, reviews, signup) | Complete |
| M9 | Supporting templates | Complete |
| M10 | Hardening and delivery | Complete |

## Quick start

    shopify theme dev --store your-store.myshopify.com
    theme-check .

The 16 self-hosted font files ship in `assets/`.

## Homepage sections, in order

1. Hero — animated 1/2/3-product carousel, promise rail, scroll parallax
2. Review marquee — auto-scrolling testimonials
3. Ingredients — botanical icon grid
4. Value pillars — three-up proposition
5. Proof — copy, stats ring, product rotator
6. Bundle rail — pre-built combos
7. Bundle tiers — mix-and-match pricing ladder
8. Product shelf — collection-backed grid with quick add
9. Range strip — full-catalogue skyline
10. Benefit grid (stacked) — why bundle
11. Category cards — collection entry points
12. Benefit grid (inline) — trust bar
13. Newsletter signup

Header group: announcement ticker + header. Footer group: sticky CTA + footer.

## Architecture

**Design tokens** are theme settings, emitted as CSS custom properties by
`layout/theme.liquid` after the stylesheets load. Translucent tints
(`--paper-2`, `--paper-3`, `--g-line`, `--g-line-2`, `--btn-ghost-line`) are
*derived* from the body and brand colours at the prototype's exact alpha
values, so a palette change stays internally consistent.

**The animated background** is a layout-level singleton rendered once in
`theme.liquid`, so a merchant cannot delete, duplicate or reorder it. Scene
depth is driven per section by a `data-scene` attribute; the controller reads
those from the DOM at runtime, so reordering sections keeps the 1 to 4
progression coherent.

**JavaScript is one shared kernel plus custom elements.** `theme.js` owns the
single scroll ticker (subscriber-based, one passive listener), the reveal
observer, reduced-motion state, and the scene/rail/bubble system. Interactive
sections — `<hero-carousel>`, `<product-rotator>`, `<site-header>`,
`<mobile-menu>` — are custom elements that initialise in `connectedCallback`
and tear down in `disconnectedCallback`, so the theme editor drives their
lifecycle and nothing leaks across edits.

**No metaobjects.** Metaobject definitions are store data and cannot ship
inside a theme, so a theme that reads them renders empty on a fresh install.
Bundles, ingredients and testimonials are section blocks with presets, which
render the prototype's content the moment a section is added. Products,
collections, menus and metafields are used where the data genuinely lives in
Shopify.

**No new frameworks.** No jQuery, no Alpine, no build step.

## Fonts

Outfit and Inter are self-hosted, replacing a render-blocking cross-origin
stylesheet plus a DNS and TLS round trip on first paint.

Shipped weights match exactly what the prototype's Google Fonts request served:
**Outfit 500/600/700/800** and **Inter 400/500/600/700**.

**Inter 800 is deliberately absent.** Ten rules in the prototype set
`font-weight:800` on Inter elements, but Inter 800 was never loaded, so those
elements resolve to Inter 700 via CSS font matching. Shipping Inter 800 would
render them heavier than the prototype.

The latin / latin-ext split mirrors Google's own subsetting. The rupee sign
(U+20B9) is in latin-ext: Inter has it, Outfit does not, in any subset. Prices
set in Outfit therefore fall back to a system font for that one glyph — as they
already did in the prototype.

## Merchant setup notes

The theme installs and renders on a clean development store using placeholder
products. For production content:

- **Collections.** The product shelf, range strip, bundle-tier previews and
  category cards take collection pickers. Empty pickers fall back to onboarding
  placeholders, so nothing breaks.
- **Menus.** Header nav, footer columns and footer legal links use menus.
- **Product badges.** The shop card reads a `custom.badge` product metafield
  ("Best seller" / "Top rated" / "New"), then falls back to a matching tag,
  then to none.
- **Product ratings.** The shop card reads `reviews.rating` and
  `reviews.rating_count`, the namespace most review apps populate.
- **Bundle products.** Each combo block has an optional "sellable bundle
  product" picker. Leave it empty for a link-only marketing card, or point it
  at a real bundle product to turn the button into a working add-to-cart.

## Bundle pricing

- **Combos** are fixed compositions. With the sellable-product picker set, the
  card becomes a real add-to-cart at that product's price; otherwise it's a
  marketing card with a manual price and a link.
- **Tiers** ("pick any 3 for the price") are a mix-and-match rule with no native
  Shopify primitive. The tier cards link to a collection; cart-level
  enforcement would require a Shopify Function, deliberately out of scope.

Savings and per-unit prices are always **computed** from the prices, never
typed, so a card can never contradict itself.

## Accessibility

- Skip-to-content link, first in tab order.
- Heading levels are semantically correct at every position; the review section
  carries a visually-hidden `<h2>` to avoid an h1 to h5 jump.
- The hero carousel pauses on hover **and keyboard focus**, announces slide
  changes via a visually-hidden `aria-live` region, marks the active dot with
  `aria-current`.
- The review marquee's duplicated track is `aria-hidden`, so each review is
  announced once.
- Star ratings render glyphs `aria-hidden` with a visually-hidden label.
- The newsletter and all account forms have associated labels, `autocomplete`,
  a visible focus ring, and announced success/error states.
- All motion respects `prefers-reduced-motion`, including a live `change`
  listener so toggling the OS setting mid-session takes effect.
- The mobile menu traps focus, closes on Escape, returns focus to the trigger.

### Contrast findings — documented, not silently changed

These fail WCAG AA in the prototype. They are **not** altered in code, because
doing so would change brand colours on a build whose first requirement is pixel
accuracy. Every one is a theme setting the merchant can adjust in one click.

| Token | Usage | Measured | Recommendation |
|---|---|---|---|
| `--paper-3` at 56% | Kickers, fine print, strikethrough prices | ~4.0:1 | Raise alpha to ~0.68 |
| `--accent` `#b8701c` | Chip text at 9–11px | ~3.9:1 | A darker tone for small text |
| `--leaf-lt` `#7a9c1e` | Rating star glyphs | ~3.1:1 | Replace with `--leaf` |
| Focus ring `#4f7d10` | Against the deepest scene | ~2.4:1 | Add a white outer stroke |

The prototype's footer company name, which carried an inline colour at roughly
1.2:1, is corrected to inherit a legible token — that was broken output, not a
brand judgement.

## Deliberately out of scope

- **Metaobjects** — definitions can't ship in a theme.
- **Shopify Functions for mix-and-match pricing** — needs a custom app.
- **Cart drawer and predictive search** — no prototype reference. Add-to-cart
  navigates to `/cart`; search links to `/search`.
- **`content-visibility: auto`** — needs measured `contain-intrinsic-size`.
- **Breakpoint consolidation** — would move where layout changes occur.
- **Structured data (JSON-LD)** — outside this brief.
- **Typography theme settings** — every size is a hard-coded `px`/`clamp()`.

## Project structure

    assets/          base.css, ambience.css, chrome.css, theme.js,
                     hero-carousel.js, product-rotator.js, chrome.js, 16 fonts
    config/          settings_schema.json, settings_data.json
    layout/          theme.liquid, password.liquid
    locales/         en.default.json, en.default.schema.json
    sections/        13 homepage sections, header/footer groups, main-* templates
    snippets/        icon, button, product-media, price, panel-head,
                     card-product, card-editorial, stars, marquee,
                     brand-lockup, ambience, meta-tags
    templates/       *.json + gift_card.liquid + customers/*.json

## Commit convention

Conventional Commits, one milestone per pull request, screenshots at
375 / 768 / 1440.
