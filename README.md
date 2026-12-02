# Workwell

Workwell is a Next.js app for a four-week remote employee wellbeing campaign. Its employee experience combines a weekly challenge, a searchable resource library, virtual events, and private tools for everyday habits. Its organizer experience covers content review, event attendance, and aggregate reporting.

## Run locally

Requires Node.js 22.13 or later. Node.js 24 is recommended.

```sh
npm ci
npm run dev
```

Open [Workwell](http://127.0.0.1:3000). Choose **Sign in** and select **Employee demo** to try activities and check-ins, or choose **Coordinator demo** to open campaign management. Content creator, planner, and analyst demos are available on the same screen. Development enables these sample accounts by default. Use `WELLNESS_DEMO=0` to disable them.

Use **العربية** or **English** in the header to switch languages. The app remembers your choice in this browser and mirrors the layout for Arabic. Library summaries and blog posts are available in Arabic, with the original PDFs and videos labeled in their source language.

```sh
npm run typecheck
npm run build
npm start
```

## Structure

```text
src/
  app/                      App Router layouts and route entry points
    (workspace)/            Dashboard, activity tools, resources, events, admin
  components/               Responsive navigation shared by routes
  features/
    account/                Account forms and server actions
    activities/             Hydration, timers, and end-of-work checklist
    campaign/               Challenge, event scheduling, attendance, and reports
    feedback/               Survey questions, persistence, and aggregation
    library/                Catalog, filtering, media, and editorial workflow
  lib/                      Small shared utilities
  server/                   SQLite connection, schema, and session authorization
public/
  images/                   Dashboard photography
  library/                  Four source articles in PDF format
```

Route entry points compose UI from feature modules. Server actions validate input and permissions. Repositories handle SQLite queries, and client components handle interactive state. Water and checklist data belong to the signed-in account. The library and self-paced timers are accessible to guests.

## Organizer setup

1. Copy `.env.example` to `.env.local` and set `WELLNESS_ADMIN_EMAIL` and a strong `WELLNESS_ADMIN_PASSWORD` of at least 12 characters to provision the first coordinator.
2. Sign in, set the campaign launch date in **Campaign management**, and generate single-use invitation codes in **Settings**. The application displays each code for the organizer to distribute.
3. Use **Library → Manage resources** to create blog drafts and review, approve, and publish submissions. Under **Campaign management → Events**, review instructor and expert candidates, record contact and confirmation status, and enter the meeting link for each session. A confirmed contact appears as the event host unless an organizer supplies a different display name.
4. Open the campaign after six weeks of preparation. The schedule provides four themed weeks and a seven-day closeout period. Use the optional baseline survey before launch and the follow-up survey during closeout. The demo account can exercise both survey forms at any time.
5. Confirm event attendance in Campaign management. Coordinators and analysts can print a report, download CSV, and archive a version when the closeout survey window has closed. Reported survey scores are aggregated and small groups are suppressed outside demo mode.

The default SQLite database lives at `.workwell/workwell.sqlite` and is ignored by Git. For a self-hosted Node.js installation, use a persistent volume for `WELLNESS_DB_PATH`, enable secure session cookies behind HTTPS, and leave demo mode disabled. Live sessions use organizer-supplied links. Hydration reminders run on the open tracker page. Survey dates use the campaign timezone, while event times and personal activity history use the participant timezone.

### Vercel hosting

Connect a Turso Cloud SQLite database to the Vercel project's production environment. The Marketplace integration supplies `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. The app initializes its schema on first use and uses secure cookies on Vercel. Local development continues to use the SQLite file unless the Turso variables are set.

Set `WELLNESS_ADMIN_EMAIL` and either `WELLNESS_ADMIN_PASSWORD` or `WELLNESS_ADMIN_INVITE_HASH` before the first coordinator signs in. For the invitation option, privately give the coordinator the original 48-character hexadecimal code so they can enter it under **Join with an invitation** and set their own password.

Employees can open **Events → Reserve a spot** and optionally provide a preferred time and fitness level. The published session time stays fixed. Coordinators and planners can see these selections in the event roster.

## Content and media

The Library includes the four supplied articles, original remote-work blog posts, and videos from NHS Every Mind Matters and the [UC Center for Occupational and Environmental Health](https://www.coeh.berkeley.edu/ergotips). The dashboard image is `public/images/workwell-home.webp`, created with the built-in image generation tool.

> Use case: photorealistic-natural. Create one landscape 3:2 editorial lifestyle photograph for a modern remote-employee wellbeing dashboard. A woman with warm brown skin and dark loosely tied hair in a cream knit top, wearing simple headphones around the neck, pauses thoughtfully with a green ceramic mug by a sunlit home-office window. Candid side view, figure center-right, laptop and notebook suggest working from home, modest lived-in room, leafy olive plant and soft natural shadows. Warm morning light, rich natural forest green accents, tactile photojournalistic detail, serene human moment, unposed. Harsh gradients, surface graphics, overlaid text, logos, and watermarks excluded.
