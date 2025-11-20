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

In development, magic link emails are logged to the console.
