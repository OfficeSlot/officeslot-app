# Changelog

All notable changes to OfficeSlot will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [0.1] - 2026-10-16

### Added

- Account management data model with stable IDs
- User model with roles (admin, member) and account relationships
- Office location models (offices, floors, desks)
- Desk status tracking (available, unavailable, maintenance)
- Email authentication with NextAuth.js magic links
- Basic dashboard UI with protected routes
- SQLite database with Drizzle ORM
- Database indexes for foreign keys

### Technical

- Next.js App Router
- TypeScript with strict mode
- Tailwind CSS with dark mode support
- Drizzle ORM with better-sqlite3
- NextAuth.js v5 beta for authentication
