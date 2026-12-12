# standCV

standCV is a B2C product for job seekers. You upload a CV and get back only real, recently posted jobs you're eligible for. For each job you get a CV tailored in your own voice and the warm contacts you already have there. A person sends each application only once you approve it.

This folder is a temporary home. Everything here will move to its own repository (`jaclwalekr/standcv`) later. It has no connection to the Shopify theme in the rest of this repository.

## Decisions (locked)
- **Market:** mid-career and senior professionals in the US and UK, many of them recently laid off. English only. Germany, France and Spain come later, translated.
- **Offer:**
  - Free "why no callbacks?" check.
  - Job Sprint: **$39 / £32** for 25 fresh matched jobs, 5 tailored CVs and cover letters, and a referral message for each company, delivered within 24 hours.
  - Done-With-You 50: **$199 / £159**.
  - Later, a $15 / £12 weekly pass.
- **Never:**
  - Sell application volume.
  - Auto-submit without the user's approval.
  - Invent CV content.
  - Require a card for the trial, or make cancelling hard.
  - Promise interviews.
  - Scrape LinkedIn.

## Contents
| Path | What |
|---|---|
| `site/index.html` | Landing index for the plan pages |
| `site/plan.html` | Launch plan v4: decisions, 72-hour timeline, scoreboard, copy, build brief, EU roadmap |
| `site/problems.html` | Problem discovery report: 10 live job-seeker problems with dated sources (independently fact-checked) |
| `docs/standCV-plan-v4.pdf` | PDF of the launch plan |
| `docs/standCV-problems-report.pdf` | PDF of the problem report |
| `docs/research-v1-competitors.md` | Original competitor and pricing research (v1; its UK-visa wedge was superseded by v4) |

To view the pages locally, run `python3 -m http.server -d standcv/site 4173`.

## Build brief (for the fulfilment build)
| Track | Due | Done when |
|---|---|---|
| Storefront | h6 | Landing page with a USD/GBP switch, privacy and terms pages, and Stripe Payment Links. A test payment works in both currencies. |
| v0 kit tool | h8 | CV goes through live search (JSearch for the US, Reed and Adzuna for GB), then a freshness check, then a ranked list. A draft takes 10 minutes or less. |
| Job index | h16 | Daily import. Only jobs 21 days old or less with a direct employer link. Signals for ghost jobs. Embeddings. More than 10k US/UK jobs. |
| Matching | h20 | Parse the CV, apply filters and eligibility, run vector search, then an LLM re-rank with reasons. At least 7 of the top 10 are relevant on 10 test CVs. |
| Kit generator | h24 | Tailored CVs, cover letters and referral DMs. Only facts from the user's CV, with a change log. One command produces the kit as a PDF. |
| Self-serve app | days 4–7 | Sign-up, dashboard, paywall, tracker, "delete my data". |

**Expected environment variables** (stored as Hoplite project secrets, never committed):
- `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`
- `REED_API_KEY`
- `ADZUNA_APP_ID`
- `ADZUNA_APP_KEY`
- `RAPIDAPI_KEY`
- `STRIPE_SECRET_KEY` (restricted)
