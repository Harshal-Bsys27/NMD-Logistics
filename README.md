# NMD Logistics

NMD Logistics is a role-based logistics operations platform for managing delivery orders from dispatch through customer handoff. The project includes a web dashboard for operations staff, a native Android app for delivery personnel, and a Supabase backend.

## Current project status

The repository contains a working end-to-end operations platform rather than a
single showcase or prototype. Staff can manage operations, Supabase enforces
workflow and access rules, customers can use private tracking/feedback links,
and the Android driver app covers the primary in-field delivery workflow.

| Area | Implemented in the repository |
|---|---|
| Staff web app | Dashboard, orders, dispatch, assignments, drivers, reports, analytics, settings, delivery issues, customer tracking/feedback pages |
| Operations workflows | Draft/release/assign/accept/start/complete/failed delivery transitions and issue review |
| Deadline monitoring | Dashboard delivery-health watchlist plus driver assignment deadline and due/overdue indicators |
| Real-time web updates | Supabase Realtime with refresh/polling fallbacks and an in-app notification menu |
| Web notifications | Browser-local history for order/assignment events, staff delivery issues, and overdue deliveries; optional browser desktop permission |
| Customer communication | Private tracking/feedback links and consent-based email notifications |
| Android driver app | Sign-in, Google sign-in support, assignments, availability/profile, proofs/signature, delivery issues, themes/settings, and deadline indicators |
| Security | Supabase Auth, application roles/statuses, server authorization, PostgreSQL RLS, private proof storage controls |
| Android push | **Not yet configured**; Firebase/FCM, device-token storage, and a server sender are required |

Android push should not be treated as installed or complete until Firebase
configuration and live-device verification are in place.

## Architecture

```mermaid
flowchart LR
    Customer["Customer<br/>Tracking / feedback link"] --> Web["Next.js web app<br/>App Router + API routes"]
    Staff["Admin / supervisor"] --> Web
    Driver["Android driver"] --> RN["React Native app"]

    Web --> Auth["Supabase Auth"]
    Web --> DB["PostgreSQL"]
    RN --> Auth
    RN --> DB
    RN --> Storage["Supabase Storage"]

    Auth --> DB
    DB --> Realtime["Supabase Realtime"]
    Realtime --> Web
    Realtime --> RN

    DB --> RLS["Row Level Security"]
    DB --> RPC["Workflow constraints and RPCs"]
    Storage --> Proofs["Private delivery proofs"]

    Web --> SMTP["Configured customer email provider"]
    SMTP --> Customer

    subgraph "Push not yet configured"
        FCM["Firebase Cloud Messaging"]
        Sender["Server-side sender"]
        Sender -. future .-> FCM
        FCM -. future .-> RN
    end
```

### Responsibility boundaries

- **Next.js web app:** staff UI, public customer tracking/feedback pages, server
  API operations, session validation, and email-facing workflows.
- **React Native Android app:** driver sign-in, own-assignment workflows,
  availability/profile/settings, proof capture, and field updates.
- **Supabase Auth:** identity and sessions.
- **PostgreSQL:** source-of-truth operations data, migrations, RLS, triggers,
  status constraints, and workflow RPCs.
- **Supabase Realtime:** live invalidation/update channels and notification
  events in both clients.
- **Supabase Storage:** private delivery proof media and controlled access.
- **Server-only secrets:** privileged Supabase and email operations; never in
  browser or Android code.

## What it does

- Manage customers, orders, delivery personnel, assignments, and operational reports.
- Dispatch orders to available drivers and enforce order and assignment workflows.
- Highlight active orders that are overdue or due within the next hour using their delivery deadlines and in-progress route ETAs.
- Surface real-time web alerts for new orders, assignment changes, open delivery issues, and overdue deliveries.
- Let drivers accept work, update delivery progress, capture recipient acknowledgement and proof of delivery, and report failed delivery attempts.
- Give administrators and supervisors an operations queue for reviewing delivery issues and returning orders to dispatch.
- Send consent-based delivery emails and private customer tracking or feedback links.
- Keep operational data current with Supabase Realtime and refresh fallbacks.

### Operational workflows

1. Staff create an order and record the customer details and any email consent.
2. Staff release an eligible order to dispatch and assign an available driver.
3. The driver accepts the assignment, starts delivery, and records the outcome.
4. For a successful handoff, the driver records the recipient and delivery proof. For an unsuccessful attempt, the driver records an issue for staff follow-up.
5. Staff review delivery issues in the dashboard and can return a resolved order to the dispatch queue.
6. Customers can follow delivery milestones through a private tracking link. Delivery confirmation, tracking, and feedback email behavior depends on the relevant recorded consent and server configuration.

The database enforces important order and assignment transitions. The dashboard and driver app provide the user interface for those workflows, while Row Level Security and server-side authorization control access to data and privileged operations.

### User roles

| Role | Typical access |
|---|---|
| Administrator | Manage operations and staff access, including staff invitations |
| Supervisor | Manage logistics operations and review delivery issues |
| Delivery personnel | View and update their own assignments, record delivery proof, and report issues |
| Customer | No staff account required to view a delivery; uses a private tracking or feedback link when available |

Exact permissions are enforced in the application and database. See the [architecture guide](./docs/architecture/SYSTEM-OVERVIEW.md) for role boundaries and authentication details.

## Screenshots

Screenshots are not yet included in the repository. This section is reserved for
real captures of the web dashboard and Android driver app; mockups are not used
as product screenshots.

| Screen | What to capture | Suggested file |
|---|---|---|
| Operations dashboard | Key metrics and the delivery-health watchlist | `docs/screenshots/operations-dashboard.png` |
| Dispatch board | Order queue, assignment status, and driver allocation | `docs/screenshots/dispatch-board.png` |
| Delivery issue review | An issue awaiting staff review, using demo data | `docs/screenshots/delivery-issues.png` |
| Customer tracking | Public milestones for a demo delivery | `docs/screenshots/customer-tracking.png` |
| Driver app — deliveries | Active assignment card with a delivery deadline | `docs/screenshots/driver-deliveries.png` |
| Driver app — delivery proof | The completion flow with test recipient and proof data | `docs/screenshots/driver-delivery-proof.png` |

When adding captures, save them in `docs/screenshots/` and replace this table
with embedded images, for example:

```markdown
![Operations dashboard showing the delivery-health watchlist](docs/screenshots/operations-dashboard.png)
```

Use demo accounts and test records only. Before committing an image, remove or
obscure customer and driver names, phone numbers, addresses, email addresses,
private tracking links or tokens, signatures, and any other personal or
confidential information. Crop or resize captures so the relevant screen is
readable on GitHub without including browser or device clutter.

## Applications and technology

| Area | Technology |
|---|---|
| Web dashboard and API | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS, shared React components, Recharts |
| Authentication and data | Supabase Auth, PostgreSQL, Row Level Security, Realtime |
| Driver app | React Native Android app |
| Customer email | Server-side Gmail SMTP integration |

The web app is at the repository root. The Android driver app is a separate React Native project in [`mobile-driver/`](./mobile-driver/).

### Operations notifications

The web dashboard notification menu receives live order and assignment events,
alerts administrators and supervisors to open delivery issues, and highlights
overdue active deliveries. Drivers only receive overdue alerts for their own
assignments. Notification history is saved in the current browser profile;
optional desktop alerts require browser permission. These web notifications
are not a cross-device inbox, and Android push notifications are not currently
enabled.

## Getting started

### Requirements

- Node.js and npm
- Access to a configured Supabase project
- Docker Desktop only if you want to run the local Supabase stack

### Web dashboard

From the repository root, install dependencies and create your local environment file:

```powershell
npm install
Copy-Item .env.example .env.local
```

Set the Supabase URL and public anon/publishable key in `.env.local`. Set `NEXT_PUBLIC_APP_URL` to `http://localhost:3000` for local work. The server-only service role key is required only for server operations that use the Supabase admin client. Gmail settings are needed only to test customer email delivery.

The expected variable names and placeholders are in [`.env.example`](./.env.example). Do not copy real credentials into documentation, commit `.env.local`, or expose a server key to browser code.

Start the dashboard:

```powershell
npm run dev
```

On Windows, the development launcher keeps Next.js build output in a local
per-workspace cache outside OneDrive to avoid synced-file reparse-point errors.
Use `npm run dev:clean` to clear that local development cache.

Open the local URL printed by Next.js. The application uses invite-only staff access; see the [admin access guide](./docs/user-guides/ADMIN-ACCESS-AND-INVITATIONS.md) for initial administrator setup and staff invitations.

### Database

Database changes are maintained as ordered migrations in [`supabase/migrations/`](./supabase/migrations/). To inspect migration status for a linked project:

```powershell
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npm run db:status
```

Review the linked project and planned migrations before applying changes to any hosted database. Push migrations only when you intend to update that project:

```powershell
npm run db:push
```

For local database development, start Docker Desktop first:

```powershell
npm run db:start
npm run db:lint
```

`npm run db:reset` resets the **local** database and reapplies migrations; it deletes local database data. Never use it against a hosted project. Treat the migration files as the source of truth; [`database/schema.sql`](./database/schema.sql) is a reference snapshot, not an alternative migration path.

The first administrator must be provisioned by an authorized project owner; public self-registration is not the staff onboarding flow. Follow the [admin access guide](./docs/user-guides/ADMIN-ACCESS-AND-INVITATIONS.md) after configuring Supabase Auth and applying the required migrations.

### Android driver app

The driver app requires Node.js 22.11 or newer, Android Studio, Android SDK Platform 37, Android Build-Tools 37, and NDK 27.1.12297006. From `mobile-driver/`:

```powershell
Copy-Item .env.example .env
npm install
```

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `NMD_WEB_APP_URL` in `mobile-driver/.env`. `GOOGLE_WEB_CLIENT_ID` is needed only if native Google sign-in is configured. Connect an Android device or start an emulator, then run:

```powershell
npm run android
```

See the [driver app guide](./mobile-driver/README.md) for Google sign-in configuration, standalone APK builds, and installation. Never put a Supabase service-role key or other server secret in the Android app.

## Customer communication

Customer-facing tracking and feedback use private links; customers do not need an account in the staff application. Email delivery requires the relevant customer consent, an email address, and server-side email configuration. The tracking page is intentionally limited to delivery milestones and does not expose internal delivery issue notes, proof media, driver details, or customer addresses.

See the [tracking and delivery issue guide](./docs/user-guides/CUSTOMER-DELIVERY-TRACKING.md), [feedback guide](./docs/user-guides/CUSTOMER-DELIVERY-FEEDBACK.md), and [email setup guide](./docs/user-guides/EMAIL-DELIVERY.md) for implementation and rollout details.

## Common checks

Run web checks from the repository root:

```powershell
npm run type-check
npm run lint
npm run build
```

Run driver app checks from `mobile-driver/`:

```powershell
npm run type-check
npm run lint
npm test -- --runInBand
```

## Project layout

| Path | Contents |
|---|---|
| `app/` | Web pages, layouts, and API routes |
| `components/` | Shared dashboard and UI components |
| `hooks/` | Authentication and operations data hooks |
| `lib/` | Supabase clients, validation, email, and application helpers |
| `services/` | Database and authentication operations |
| `types/` | Shared TypeScript types |
| `supabase/migrations/` | Ordered database schema and workflow changes |
| `database/` | Reference database schema snapshot |
| `mobile-driver/` | Native React Native driver application |
| `docs/` | Setup, architecture, and workflow guides |

## Security notes

- PostgreSQL Row Level Security and server-side authorization enforce access boundaries; hiding a page or button is not authorization.
- Keep `.env.local` and `mobile-driver/.env` out of source control.
- `SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security. Use it only on the server and never expose it with a `NEXT_PUBLIC_` prefix.
- The Android app must use only the Supabase project URL and public anon/publishable key.
- Customer email is sent only where the relevant workflow has recorded consent. Keep private tracking tokens and delivery proof media out of logs and public pages.

## Documentation

- [Documentation index](./docs/README.md)
- [System architecture and diagrams](./docs/architecture/SYSTEM-OVERVIEW.md)
- [Architecture and development guide](./ARCHITECTURE.md)
- [Project setup and deployment](./docs/getting-started/PROJECT-SETUP.md)
- [Admin access and invitations](./docs/user-guides/ADMIN-ACCESS-AND-INVITATIONS.md)
- [Email delivery](./docs/user-guides/EMAIL-DELIVERY.md)
- [Customer delivery feedback](./docs/user-guides/CUSTOMER-DELIVERY-FEEDBACK.md)
- [Customer delivery tracking and delivery issues](./docs/user-guides/CUSTOMER-DELIVERY-TRACKING.md)
- [Android driver app setup](./mobile-driver/README.md)
