# Nothing Urgent — Shopify theme

An Online Store 2.0 theme in the manner of a quiet, film-photographed fashion magazine: paper ground, one serif throughout, wide margins, slow fades, and no urgency of any kind. Built around boxy heavyweight printed tees.

## The rules it keeps

- **Colour**: paper `#EFE8DC` ground; oat `#DCCCBA` and sand `#C6AE93` for blocks and rules; dusty rose `#D9BEB8` for the hover wash and one editorial band; terracotta `#9C4A34` only as the accent (active link, link hover); ink `#1A1714` for all type. Slate blue and teal belong inside photography only.
- **Type**: Instrument Serif for display, Lora for text — no sans anywhere, including buttons and forms. Display 44–72px (30–40px on mobile), small caps at 11.5px / 0.14em, body 15–16px at 1.65 leading, 62ch measure. The second line of any statement is italic, one size down.
- **Buttons**: outline or underline only, no fills, 2px corners at most.
- **Film**: every image gets the same warm grade, grain and dust specks (Theme settings → Film). Light leaks are per section.
- **Motion**: opacity + 8px reveals at 700ms, hover zoom capped at 1.02, nothing auto-plays, all off under reduced motion.
- **Never**: countdowns, stock badges, star ratings, sticky add-to-cart, rounded cards, shadows, UI gradients, icon sets, auto-advancing carousels, entry popups, cross-sell in the cart.

## Sections

| Section | Use |
| --- | --- |
| `hero-layered` | Double-exposure hero: ground (arches, water, sky), translucent figure, optional third exposure. Letterspaced wordmark top, italic line bottom-left, text link bottom-right, all on paper scrims. Max 82vh, ground image preloaded. |
| `statement-band` | Display line + italic line, centred, vast margins. Paper, oat, or rose (use rose once). |
| `featured-asymmetric` | Three products: one across 8 columns, two across 4, offset vertically. |
| `editorial-fullbleed` | One photograph, one small italic caption beneath. On product pages it can use the product's last image. |
| `set-grid` | Up to three studio images with one line each, hairline sand rules between. |
| `worn-with` | Three products in a row (picked, or three others from the catalogue). |
| `accordion-detail` | Standalone hairline accordions for pages. |
| `newsletter` | "At leisure." — one field, one text button. |

The product page has blocks for title (with the italic metafield line), price, description, size chips, a single outline add button, motif/set/film notes, and Detail / Fit / Delivery accordions. Collections have a 2/3-column grid with an uneven rhythm, a "Filter" link that opens a drawer, and sorting reduced to *Editor's order* and *Price*. The cart drawer opens with "Nothing urgent." above the items.

## Seasoning

Small surprises, all in Theme settings → Seasoning and all easy to switch off:

- **Ink marks** — candle, pear, keyhole and doorway line drawings in terracotta that draw themselves the first time they're seen; the candle flame flickers. On statement bands (pick one per band), the empty bag, an empty collection, the 404 page and the footer.
- **Lines a click away** — clicking the hero's italic line or the footer line slowly turns it to the next line from the copy bank.
- **Tab whisper** — the browser tab reads "Take your time." while the visitor is in another tab, and "Welcome back." when they return.
- **Patient buttons** — rest the pointer on Add to bag for a few seconds and it says "Whenever you're ready."; checkout says "Only if you're sure."
- **The hour** — the footer reads the visitor's own clock: "2:12 pm. A good hour for very little."

## Metafields

Create these product metafield definitions (namespace `custom`, single-line text):

| Key | Shown as |
| --- | --- |
| `custom.serif_line` | Italic line under the product name |
| `custom.print_motif` | "Print" in the notes block |
| `custom.set_name` | "Set" in the notes block |
| `custom.film_stock` | "Film" in the notes block |

## Imagery

- First product image: garment squared to the camera, chest print legible, model at half to two-thirds of the frame height. The theme can't enforce this, so it's an upload rule.
- Last product image: the landscape shot from the same set — the product page shows it full bleed.
- Paper-toned backgrounds only, never pure white. No coffee cups, laptops, phones or street signage.

## Setup

```sh
shopify theme push --unpublished   # or zip the repo and upload in Online Store → Themes
```

- **Menus**: `main-menu` drives the header; the footer takes up to four columns (menus, a text column, social links).
- **Homepage**: upload the hero ground and figure images, the editorial image and the three set images, and pick the featured collection.
- **Filters**: set them up in Search & Discovery; they appear in the Filter drawer.
- **Email**: `notifications/order-confirmation.liquid` is a matching order-confirmation template. Paste it into Settings → Notifications → Order confirmation. It's excluded from theme uploads.

## Local preview

`cd dev/preview && npm install && npm start` serves the theme at http://localhost:3000 with sample products, a working in-memory bag and filters. It is excluded from theme uploads by `.shopifyignore`.
