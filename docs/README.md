# NMD Logistics Documentation

Welcome to the project documentation. Start with the guide that matches what you need to do.

## Documentation map

| Area | Start here |
|---|---|
| Project overview and architecture | [System architecture](./architecture/SYSTEM-OVERVIEW.md) |
| Local setup, Supabase, migrations, and deployment | [Project setup](./getting-started/PROJECT-SETUP.md) |
| Android driver setup | [Driver app README](../mobile-driver/README.md) |
| Staff access and invitations | [Admin access and invitations](./user-guides/ADMIN-ACCESS-AND-INVITATIONS.md) |
| Customer tracking and delivery issues | [Customer delivery tracking](./user-guides/CUSTOMER-DELIVERY-TRACKING.md) |
| Customer feedback and emails | [Customer delivery feedback](./user-guides/CUSTOMER-DELIVERY-FEEDBACK.md) |
| Email and SMTP setup | [Email delivery](./user-guides/EMAIL-DELIVERY.md) |

## Guides

| Document | What it covers |
|---|---|
| [Project setup](./getting-started/PROJECT-SETUP.md) | Local development, environment variables, Supabase setup, migrations, and deployment |
| [Admin access and invitations](./user-guides/ADMIN-ACCESS-AND-INVITATIONS.md) | First administrator bootstrap, role permissions, inviting supervisors and delivery personnel, and troubleshooting access |
| [Email delivery](./user-guides/EMAIL-DELIVERY.md) | Supabase Auth email templates, SMTP providers, no-domain testing options, and invite links |
| [Customer delivery feedback](./user-guides/CUSTOMER-DELIVERY-FEEDBACK.md) | Recipient acknowledgement, consent-based customer email, feedback links, and retries |
| [System architecture](./architecture/SYSTEM-OVERVIEW.md) | Current application structure, system diagram, authentication flow, role boundaries, and database workflow |

## Source-of-truth files

- Database changes are tracked in [`supabase/migrations/`](../supabase/migrations/).
- Environment variable names are listed in [`.env.example`](../.env.example). Keep real values in `.env.local`.
- The TypeScript application types are in [`types/index.ts`](../types/index.ts).
- Validation schemas are in [`lib/validations/schemas.ts`](../lib/validations/schemas.ts).
- [`database/schema.sql`](../database/schema.sql) is a reference snapshot; use the tracked migrations as the source of truth for applying changes.

If these guides disagree with current application behavior, verify the code and migrations and update the documentation in the same change.
