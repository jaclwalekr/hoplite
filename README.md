# Idle Hours & Co. — Shopify theme

An Online Store 2.0 theme built around one idea: **the store is the headquarters of an old-money company (est. 1897) that has never done a day's work.** Quiet luxury in the materials (ivory paper, boardroom green, brass, engraved serif type), streetwear humour in everything those materials say.

## The building

| Store part | In the building |
| --- | --- |
| Navigation | Brass elevator panel with an LED floor display. Pressing a floor chimes, closes brass doors, and opens them on the next page. Bottom bar on mobile. |
| Homepage hero | Split-flap departures board in the lobby; headlines clatter between phrases, departments show OPEN / BOARDING / CANCELLED and link to collections. |
| Header | Engraved letterhead and a punch-clock time card counting each visitor's "hours not worked". |
| Announcement bar | Company stock ticker (LEISURE ▲, AMBITION ▼). |
| Product cards | Personnel files: tab number, paper clip, "Employee of the month" rosette (tag `Bestseller`), "New hire" (tag `New`), "Pay cut" on sale, "Position filled" when sold out. |
| Collection | Staff directory with a Files / Ledger toggle; the ledger previews each photo at the cursor. |
| Product page | Personnel record: compensation, start date, typewriter-key size picker, performance review. Adding to the bag stamps a wax "APPROVED" seal. |
| Cart | Requisition Form 27-B, in triplicate, with a signature that writes itself. |
| Sections | Business card (tilts, turns over), typed interoffice memo with coffee ring, office-door floor directory, job application newsletter with an acceptance letter, employee-handbook footer. |
| Idle visitors | Screensaver: the monogram bounces around; hitting a corner earns the day off. |
| 404 / password | "This position has been eliminated." / a swinging CLOSED sign. |

## Install

```sh
shopify theme push --unpublished   # or zip the repo and upload in Online Store → Themes
```

## Setup checklist

- **Menus**: `main-menu` drives the header and the elevator floors (the homepage link becomes floor L); `footer` becomes the handbook's table of contents.
- **Homepage**: pick a collection for *Personnel files*, link the lobby board rows and office doors to collections, and upload the arched portrait, memo photo and door photos.
- **Tags**: `Bestseller` and `New` drive the rosette and stamps.
- **Theme settings → The building**: turn the elevator, door transition, chime, time card and screensaver on or off, and set the screensaver delay.

## Local preview

`cd dev/preview && npm install && npm start` serves the theme at http://localhost:3000 with sample products and a working in-memory bag. It is excluded from theme uploads by `.shopifyignore`.
