# standCV — Research and 72-hour first-sale action plan
*Prepared 12 Dec 2026. The prices and competitor details come from vendor pages and comparison blogs (sources are listed in §9). Items marked (unverified) were not confirmed.*

---

## 1. TL;DR

- **Don't build a generic auto-apply bot.** That market is crowded, and its best-known products have trust and refund problems: LazyApply rates about 2.2 on Trustpilot and JobCopilot about 1.7. LinkedIn and job boards also ban automation.
- **The wedge: "Upload your CV → get visa-sponsored jobs you actually fit, with tailored CVs, in 24h."**
  - Start with the UK Skilled Worker route. US H-1B comes second.
  - This audience is large, desperate and organised in communities you can reach in days. It already pays £4.99 a week to $29 a month for simple sponsor-job lists that don't match against a CV.
- **Sell before the software exists, using concierge fulfilment.**
  - A free CV Match Check feeds a **$29 Job Sprint Kit**, with a **$149 Done-With-You** upsell.
  - Payment is through Stripe Payment Links. The build swarm's internal tool plus a human produce the kits. The self-serve app follows.
- **72-hour math (assumption):** 60–100 free-check requests → 40 delivered → 5–10% buy, which means **2–4 sales by hour 72**.
  - Sales come from one-to-one conversations, not organic traffic.

---

## 2. Market and competitors

### Uptal (the inspiration)
- **Product:** you upload a CV and see matches in about 30 seconds. It then either **auto-applies** (up to 300 applications a month) or lets you **swipe-approve** each one, with an optional tailored CV per job.
- **Coverage:** Saudi Arabia is live, with about 20k jobs. UAE, US and other GCC countries are "coming soon".
- **Business model:** two-sided. Job seekers pay for 1-, 4- or 12-month auto-renewing plans (price shown only at checkout), with no refunds. Employers buy a hiring agent and access to a talent database.
- **Takeaway:** Uptal's edge is being local, not its technology.

### Competitor landscape (Dec 2026)
| Tool | What it does | Price | Signal |
|---|---|---|---|
| Jobright | US board, match scores, autofill, agent | ~$40–50/mo | Market leader, $7.7M raised, Trustpilot 4.8 |
| Simplify | Free autofill, paid autopilot | $19.99/wk, $39.99/mo | Chrome 4.8, early-career users |
| Teal | Tracker and tailoring (no auto-apply) | $13/wk, $29/30 days | Strong brand |
| Huntr | Tracker and tailoring | $40/mo | Publishes data that tailored CVs get more interviews |
| Careerflow | CV, LinkedIn, tracker | $8.99/wk, $23.99/mo | — |
| AIApply | Tailoring and auto-apply | $29–49/mo | Trustpilot 4.3 |
| LazyApply | Bulk auto-apply | $99–999/yr | Trustpilot ~2.2, refund complaints |
| JobCopilot | Auto-apply | ~$28–56/mo | Trustpilot ~1.7 |
| LoopCV | Auto-apply | ~€9/mo+ | 3.8 |
| Sonara | Auto-apply | ~$24 per 4 weeks | Shut down in 2024, relaunched by BOLD |
| Jobscan / Rezi / Resume Worded | ATS scan and builder | $29–50/mo, Rezi $149 lifetime | Commodity |
| **Scale.jobs** | **Humans apply for you** | **$399 / 500 applications, $599, $999 one-time** | Strongest proof that done-for-you sells |
| Visa-job lists (Job Visa Hunt, VisaHire, UK Visa Jobs, visajobsdaily) | Lists of sponsor jobs | £4.99/wk – $29/mo | Proven demand, **no CV matching or tailoring** |

### What the data says
- **Quality beats volume.** In Huntr's 2026 data (about 2M applications):
  - 11–20 applications gave an 8.1% interview rate per application, against 2.9% for 100 or more.
  - Tailored CVs gave a 5.7% rate, against 3.1% for untailored ones.
- **Ghost jobs are common:** about 28% of career-page jobs in one sample were more than 3 months old. Job scams are also rising.
- **Job seekers buy short, urgent passes.** Weekly pricing and one-time packs convert, and one-time offers avoid the fear of recurring charges.
- **The common complaint about auto-apply tools** is the same everywhere: irrelevant matches, sloppy forms, and refunds that are refused.

---

## 3. Positioning and offer

**Positioning:** *"Stop spraying applications. Get the 25 live, visa-sponsored jobs you actually match, each checked to be real, with a CV tailored to each one."*

The differentiators are:
1. Matching against the user's CV, which the sponsor-list sites don't do.
2. Sponsor verification against the official UK Register of Licensed Sponsors.
3. A freshness and ghost-job filter (posted 21 days ago or less, with a direct employer link).
4. A human check on every order.
5. A 7-day money-back guarantee.

### Offer ladder (founding prices, available for 72h)
| Tier | Contents | Price | Anchor |
|---|---|---|---|
| **Free CV Match Check** | ATS/fit score, 3 matched sponsor jobs, top 3 CV fixes | £0 / $0 | Lead magnet |
| **Job Sprint Kit** | 25 ranked, verified sponsor jobs, each with a fit explanation and apply link; tailored CV and cover letter for the top 5; delivered within 24h | **$29** (normally $79) | Teal $29/mo, visa lists $29/mo |
| **Done-With-You 50** | Everything in the Kit, plus 50 applications prepared and submitted by a human after the client approves the list, over 7 days, with a tracker sheet | **$149** (normally $299) | Scale.jobs $399 |

- **Self-serve add-on (after launch):** a 7-day pass at $9–12, used in the §5 paywall and as the §4 fallback.

- **Guarantee:** a full refund within 7 days, no questions asked. Never promise a job or a visa.
- **Payments:**
  - Use Stripe Payment Links. They are live in minutes, and you remain the seller, so you handle VAT/tax.
  - Use Lemon Squeezy or Paddle (about 5% + $0.50) if you want them to handle EU/UK VAT. Approval can take time (unverified).
  - Price in USD, with GBP if you sell UK-first.

### Alternative wedges (pick one; default A)
- **A. UK visa-sponsorship (default).** It has an official sponsor register, the Reed and Adzuna GB APIs, and large reachable communities in Nigeria, India, Pakistan, Ghana, Kenya and the Philippines.
- **B. Gulf/MENA (Uptal's lane).** Choose this if you have a GCC network. It needs Arabic/English and Saudization-aware matching. Competition is Uptal, Bayt and local tools.
- **C. US laid-off tech workers.** This audience has the most money, but it is the most competitive. Jobright is free here.

---

## 4. 72-hour plan to first sale

### Day 0 (hours 0–8): set up the storefront
**You (James):**
- [ ] Confirm the wedge (default A) and prices.
- [ ] Buy a domain.
- [ ] Get a Stripe account live and create 2 Payment Links ($29 and $149), with a redirect to a thank-you page.
- [ ] Set up a business email.
- [ ] Prepare a real founder name, photo and LinkedIn profile for the page, as trust signals.

**Build swarm, track 1** (see §6):
- Landing page with a headline, a before/after sample, 3 tiers, the guarantee and an FAQ.
- Free-check intake form: CV upload, target role, country, visa need, email, and a consent checkbox.
- Privacy policy and terms.

**Build swarm, track 2:**
- An operator tool that turns a CV into a draft Match Check or Sprint Kit PDF in under 10 minutes.
- Produce one **sample kit** from an anonymised CV to use as social proof.

**Hour 8 checkpoint:** the page is live, a test payment succeeds, and the sample kit exists.

### Day 1 (hours 8–24): generate 60–100 free-check requests
**LinkedIn (main channel, done by hand only):**
- Post: "I'm checking 30 CVs for free this week. I'll send you the visa-sponsored UK jobs you actually match and the 3 fixes holding your CV back. Comment 'CV'."
- Reply and DM everyone who comments.
- Leave 30+ helpful comments on posts tagged #OpenToWork, "UK visa sponsorship" and "laid off".

**Facebook groups and WhatsApp/Telegram communities:**
- Join 10–15 groups such as UK sponsorship jobs groups, diaspora job groups, nursing/care/IT migration groups, and bootcamp alumni.
- **Ask admins first**, offering a free-review thread.

**Reddit:**
- Help only, with no links: r/UKJobs, r/ukvisa, r/immigration, r/resumes, r/jobs. Most ban self-promotion.
- Answer CV questions in detail, and put the offer in your profile.

**Warm network:**
- Message 20–30 people you know: "Know anyone job-hunting who needs UK sponsorship? I'll review their CV for free."

**Target:** at least 60 requests by hour 24.

### Day 2 (hours 24–48): deliver fast and convert
- Deliver each free check within 4h of the request. Speed is what sells.
- End every check with: "Want the full 25 jobs plus 5 tailored CVs within 24h? Founding price $29 until tomorrow 6pm, with a 7-day refund."
- Follow up by DM 6–12h later. Offer a 10-minute call to anyone engaged.
- Post a progress update on LinkedIn ("Reviewed 40 CVs, the 3 most common mistakes were…"). This builds authority and brings a second wave.
- **Target:** first sale by hour 48.

### Day 3 (hours 48–72): close, fulfil, and get proof
- Fulfil paid kits within 24h, with the human check.
- Ask each buyer for a testimonial and a referral ($10 off for a friend).
- Send a last call before the founding price expires.
- Post an Indie Hackers or X build-in-public thread.
- Keep Product Hunt for later, once you have testimonials. The median launch gets about 80 upvotes and only a few paying customers.

### If there is no sale by hour 48
1. Phone or video-call the 10 most engaged leads and ask what would make it a yes.
2. Offer "pay after delivery" for the $29 kit.
3. Drop the entry price to $19, or offer a 7-day pass at $9.
4. Pitch B2B: career coaches, bootcamps or migration agencies get kits white-labelled for their clients at $15–20 each. One coach can mean several sales.

### Funnel targets (assumptions to measure against)
| Stage | Target |
|---|---|
| Free-check requests | 60–100 |
| Delivered within 4h | 40+ |
| Paid conversion | 5–10% → 2–4 sales |
| Done-With-You upsell | 0–1 |

---

## 5. MVP product spec (what to build after the concierge)

**Core user flow:**
1. Upload a CV (PDF/DOCX).
2. The CV is parsed into a profile (skills, titles, seniority, location, visa need). The user confirms or edits it.
3. The user sees ranked matches with a fit score, a 2–3 line explanation, a "sponsor verified" badge, and the posting age.
4. The user gets a one-click tailored CV and cover letter per job, shown as a diff to approve. The model must never invent experience.
5. An "Open apply page" button links to the employer, and a tracker records saved, applied and interview jobs.
6. A daily email sends new matches.

**Paywall:** the free tier shows 3 matches. Paid is a 7-day pass ($9–12) or the $29 Kit. The 30-day option comes later.

**Explicitly not in the MVP:**
- Auto-apply bots.
- Any LinkedIn scraping or automation.
- Job or visa guarantees.

**Job data (legal and fast):**
| Source | Use |
|---|---|
| Reed.co.uk API | UK, free key |
| Adzuna API (GB) | Free key with daily caps. Cache results and show attribution. Storing data commercially needs their agreement. |
| JSearch (RapidAPI, $25/mo) | Google-for-Jobs long tail, queried live. Don't bulk-store. |
| Greenhouse / Lever / Ashby public boards | Direct employer links, highest quality. Build a list of companies on the sponsor register. |
| Remotive / RemoteOK / Himalayas | Remote jobs, with attribution |
| **gov.uk Register of Licensed Sponsors (CSV)** | Join employer names to job postings to set the "sponsor verified" badge (needs fuzzy name matching) |
| Avoid | Indeed (no public API), LinkedIn, Careerjet (forbids building an index), unlicensed scrapers |

**Stack:**
- Next.js on Vercel.
- Supabase for auth, a private storage bucket, Postgres with pgvector, and row-level security (RLS).
- Stripe.
- An LLM with structured JSON output for parsing.
- Embeddings, then an LLM re-rank of the top 50.
- React-PDF for documents.
- Estimated cost is under $0.50 per active user (verify LLM prices).

**Privacy minimum:**
- A consent checkbox and privacy notice at upload.
- An LLM API covered by a DPA with no training on your data.
- Strip the photo and date of birth.
- A "Delete my data" button that removes the file, the parsed profile and the embeddings.
- 90-day retention.
- No CVs in logs.
- The service suggests matches only; it makes no automated hiring decisions.
- Have a lawyer review the policies.

---

## 6. Brief for the fulfillment build swarm

You need a new GitHub repository connected to a Hoplite project. Agents cannot create repositories.

Run these as task threads with disjoint ownership:

| # | Track | Owns | Must ship by | Acceptance |
|---|---|---|---|---|
| 1 | Storefront | `apps/web` landing page, legal pages, intake form, Stripe Payment Link buttons | Hour 8 | Page live on the domain; a test payment redirects to the thank-you page; an upload with consent reaches private storage and notifies the operator |
| 2 | Job ingestion | `packages/jobs`: Reed, Adzuna GB, Greenhouse/Lever/Ashby, remote APIs; sponsor-register join; freshness filter; pgvector | Hour 12 | At least 5k fresh UK jobs indexed with apply URLs; sponsor match precision checked by hand on 50 samples |
| 3 | CV parse and match | `packages/match`: parse to JSON, embed, filter, LLM re-rank, fit explanation | Hour 16 | On 10 test CVs, the top 10 matches are judged relevant (≥7/10) by a human |
| 4 | Kit generator | `packages/kit`: tailored CV and cover letter (no fabrication), Match Check and Sprint Kit PDFs, operator CLI or admin page | Hour 20 | One command takes a CV to a kit PDF in under 10 minutes; a fabrication check passes |
| 5 | Self-serve app (after the first sale) | Auth, upload, matches dashboard, paywall, tracker, deletion, daily email | Day 4–7 | End-to-end purchase in production |

Until tracks 2–4 land (hours 12–20), Day 1 free checks are produced by the operator by hand with the hour-8 tool, using live JSearch/Reed searches. This is intended for the concierge phase.

Tracks 2, 3 and 4 depend on each other's interfaces. Agree on the schema early: `CandidateProfile`, `Job` and `Match` with score and reasons.

---

## 7. Rules (don'ts)

- Don't automate or scrape LinkedIn, Indeed or Facebook. Post and DM by hand only.
- Don't send cold email to scraped or bought lists. Contact only people who opted in by commenting, filling the form or replying.
- Don't promise interviews, jobs or visas. Say "improve your chances".
- Never invent CV content. Show the user every tailoring change.
- Don't paste customers' CVs into personal ChatGPT accounts. Use the API under a DPA.

---

## 8. Risks

| Risk | Mitigation |
|---|---|
| Community bans for self-promotion | Get admin permission, give value first, put the offer in your profile |
| Sponsor-name matching errors | Human check on every paid kit; mark matches as "likely sponsor" with a confidence level |
| Few UK sponsor jobs in some roles | Widen to remote and EU, or the US via H-1B LCA data |
| Payment provider delays | Stripe Payment Links first; a merchant of record later |
| Refund abuse | Acceptable at this stage; the guarantee drives conversion |
| Visa-advice liability | No immigration advice; link to gov.uk; only state that the employer holds a licence |

---

## 9. Sources (selection)

- **Uptal:** uptal.com, uptal.com/auto-apply, uptal.com/refund-policy
- **Pricing roundups:** get-tau.com/blog/ai-job-application-tools, serplark.com/blog/best-ai-job-application-tool, scale.jobs/pricing, careerflow.ai/premium
- **Huntr interview-rate data (via ResumeFlex):** resumeflex.com/ai-job-search-agents-compared
- **Visa-job sites:** jobvisahunt.com/pricing, visahire.co.uk/pricing, ukvisasponsorships.co.uk/vip
- **Product Hunt benchmarks:** nicheloom.com, gtmforone.com
- **Indie Hackers resume-tool case studies:** TailwindResume and others
- **LinkedIn prohibited software:** linkedin.com/help/linkedin/answer/a1341387
- **Job APIs:**
  - developer.adzuna.com/docs/terms_of_service
  - rapidapi.com (JSearch)
  - himalayas.app/docs/remote-jobs-api
  - remotive.com/remote-jobs/api
  - docs.greenhouse.io/job-board.html
  - github.com/lever/postings-api
- **Privacy:** openai.com/policies/data-processing-addendum, ICO AI-in-recruitment guidance

### Unverified
- Uptal's prices and traction.
- Live subreddit and Facebook group rules.
- Conversion rates from comment-for-DM posts.
- Stripe and merchant-of-record approval times.
- Adzuna's country list.
- Whether the UK sponsor-register join is precise enough.

**Validate the 5–10% conversion assumption on Day 2.**
