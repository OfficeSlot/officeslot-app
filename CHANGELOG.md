# Changelog

All notable changes to OfficeSlot will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [4.2.1] - 2026-10-02

### Fixed

- QR code check-in now works on Android Chrome by preserving the token through sign-in redirects
- QR codes now use absolute HTTPS URLs from AUTH_URL environment variable for consistent cross-device scanning
- Improved error message when check-in token is not recognized

## [4.2] - 2026-09-25

### Added

- Mandatory QR check-in for all desk bookings
- Check-in token for each desk
- QR code scanning page at /check-in/[token]
- Printable QR codes admin page at /admin/qr-codes
- Auto-release of bookings without check-in by 10:00 office local time
- Booking status field (active, released)
- Cron endpoint at /api/cron/release-bookings

## [4.1] - 2026-08-28

### Added

- Desk suggestion feature on booking page
- Server-side desk suggestion logic based on booking history
- Desk suggestion API endpoint
- Feature flag control for desk suggestions

## [4.0] - 2026-08-07

### Added

- Occupancy dashboard showing booked and total desks per floor and weekday
- Date range filter for occupancy data
- CSV export functionality for occupancy reports

## [3.1] - 2026-06-18

### Added

- Audit log tracking for account activity
- Audit log entries for user sign-in, role changes, invitations, and deactivations
- Audit log entries for booking creation and cancellation
- Audit log entries for account and single sign-on settings changes
- Audit log entries for feature flag enablement
- Admin page for viewing audit log entries
- CSV export functionality for audit log

## [3.0] - 2026-05-29

### Added

- Feature flag system for account-level feature toggles
- Team management with zone assignments
- Zone concept for grouping desks on floors
- Admin interface for managing teams and zones
- Team page showing zone assignments and teammate bookings
- Users can now be assigned to teams
- Desks can be assigned to zones

## [2.1] - 2026-05-08

### Added

- Parking spaces management for offices
- Parking booking system with support for standard and accessible spaces
- Option to book parking together with desk reservations
- Admin interface for managing parking spaces
- Account-level parking module configuration

### Fixed

- Sign-in form now correctly sends magic link emails
- Single sign-on requirement check now only blocks sign-in when account exists and has single sign-on enforced

## [2.0] - 2026-04-17

### Added

- Single sign-on configuration for enterprise accounts
- Single sign-on enforcement option to require single sign-on for account domains
- Single sign-on settings page for administrators
- Microsoft Entra ID setup guide documentation
- Account-level single sign-on configuration fields (identity provider entity identifier, single sign-on URL, certificate)
- Single sign-on assertion consumer service endpoint

## [1.2] - 2026-03-27

### Added

- Recurring desk bookings with weekly schedule
- Edit recurring booking series (time and weekday)
- Cancel individual occurrences without affecting entire series
- Database schema for recurring bookings and cancelled occurrences
- API endpoints for managing recurring bookings

## [1.1] - 2026-03-06

### Added

- Responsive mobile web interface for desk booking
- Platform tracking (web vs mobile_web) in analytics events
- User agent detection for all event tracking

### Fixed

- iOS date picker now displays the correct default date

## [1.0] - 2026-02-13

### Added

- Account plan and seat limit management
- Enforcement of seat limits when inviting users
- Admin dashboard for managing users and offices
- Product event tracking system with events table
- Analytics tracking for booking creation and cancellation
- Floor plan upload tracking
- Event types: booking_created, booking_cancelled, check_in, no_show, floorplan_uploaded, feature_enabled, app_version
- CI/CD workflow with lint, typecheck, and build steps

## [0.4] - 2026-01-23

### Added

- Meeting room model with capacity tracking
- Room booking with start and end times
- Microsoft Graph integration for Outlook calendar sync
- Automatic creation, update, and deletion of Outlook calendar events for room bookings
- Room availability API endpoint
- Configuration for Outlook credentials

## [0.3] - 2025-12-19

### Added

- Floor plan image upload with configurable storage directory
- Tracking of upload timestamp and admin user
- Floor plan view showing desk positions
- File size limit (10MB) for floor plan uploads with friendly error messages

### Fixed

- Large floor plan PNG files no longer fail to upload

## [0.2] - 2025-12-05

### Added

- Desk booking API endpoints (POST and GET)
- Web interface for booking desks
- Booking cancellation functionality
- Dashboard view of upcoming bookings
- Unique constraint to prevent double-booking the same desk

### Fixed

- Same desk can no longer be booked twice by different users for the same date

## [0.1] - 2025-11-21

### Added

- Account management data model with stable identifiers
- User model with roles (admin, member) and account relationships
- Office location models (offices, floors, desks)
- Desk status tracking (available, unavailable, maintenance)
- Email authentication with NextAuth.js magic links
- Basic dashboard interface with protected routes
- SQLite database with Drizzle ORM
- Database indexes for foreign keys

### Technical

- Next.js App Router
- TypeScript with strict mode
- Tailwind CSS with dark mode support
- Drizzle ORM with better-sqlite3
- NextAuth.js v5 beta for authentication
