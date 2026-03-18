# OfficeSlot

Hybrid office management for modern teams. Book desks, meeting rooms, and parking.

## Setup

```bash
nvm use
pnpm install
cp .env.example .env
```

Generate an auth secret:

```bash
openssl rand -base64 32
```

Add the secret to `.env` as `AUTH_SECRET`.

## Development

Initialize the database:

```bash
pnpm db:push
```

Start the development server:

```bash
pnpm dev
```

Open http://localhost:3000.

Sign-in emails go out through Mailgun when `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, and `EMAIL_FROM` are set. Otherwise the magic link is logged to the console.
