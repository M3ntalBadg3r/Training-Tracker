# Training Tracker

A self-hosted, multi-company platform for tracking student certifications, accreditations, instructor-led training, and online learning across product lines, business functions, and geographies.

Access & security — JWT authentication with SuperAdmin / Admin / User roles scoped per company, TOTP multi-factor authentication with forced enrolment, secrets encrypted at rest, rate limiting, and reverse-proxy aware request handling.

Data in — Bulk CSV/Excel import with automatic column mapping, name and email cleansing, strict date-format detection (including recovery of day/month-transposed Excel dates), and a Data Clean-Up console for fixing malformed names and future-dated completions. Country → region → theatre mapping is admin-managed and acts as the source of truth during import.

Data out — Thirteen interactive reports with KPI strips, drill-down charts, and grouping, including Trained but Not Certified, Legacy Replacement Gap, Learner Achievement Scorecard, Coverage/Compliance, Theatre/Region/Country Comparison, Country Coverage by Function, Catalogue Health, Program Compliance Trend, and Renewal Forecast. Everything exports to CSV, Excel, or PDF, and any report can be put on a schedule with delivery to local disk or email. Delivery to Google Drive, Box or OneDrive is also available, switched off by default, for a server administrator to enable (see [Cloud export destinations](#cloud-export-destinations-off-by-default)).

Partner programs — Fully data-driven compliance dashboards: every program defined in Program Data gets its own country, region, country-set, theatre, and global views — with per-country or pooled counting for regions and custom country sets, per-theatre minimums, and OR-logic alternative trainings — with no code changes required. A program's **By Theatre** view can also count each partner's own **target countries** inside the theatre, the By Theatre and By Country Set views can each require a per-partner minimum number of countries, and tiered programs can carry requirements that apply at every tier.

Operations — One-command install on any Debian LXC or VM, systemd service, encrypted and passphrase-portable backups with scheduled retention, and an in-app updater with stable/dev channels, automatic database and build rollback, and optional unattended updates.

Built with Next.js, React, TypeScript, PostgreSQL, and Prisma.

**Found a security problem?** Please report it privately rather than opening an
issue — see [SECURITY.md](SECURITY.md), which also documents how security is
kept current here and when full audits happen.

---

## Table of Contents

- [Getting Started](#getting-started)
  - [Quick Install (curl)](#quick-install-curl)
  - [Installation Script](#installation-script)
  - [Update Script](#update-script)
  - [Service Management](#service-management)
  - [Troubleshooting](#troubleshooting)
- [Authentication & Users](#authentication--users)
- [Dashboard](#dashboard)
- [Students](#students)
- [Training Catalog](#training-catalog)
- [Student Data (Import & Export)](#student-data-import--export)
- [Reports](#reports)
- [Admin](#admin)
  - [Region Data](#region-data)
  - [Country Sets](#country-sets)
  - [Partner Specific Program Settings](#partner-specific-program-settings)
  - [Training Data](#training-data)
  - [User Management](#user-management)
  - [System Settings](#system-settings-superadmin-only)
  - [Branding](#branding-white-labelling)
  - [Backup & Restore](#backup--restore)
  - [Updates](#updates)
  - [Scheduled Report Exports](#scheduled-report-exports)
  - [Program Data](#program-data)
  - [Wipe Data](#wipe-data)
  - [API Keys](#public-api)
- [Public API](#public-api)
- [Partner Programs](#partner-programs)
- [Offerings](#offerings)
- [Data Model](#data-model)
- [Exporting Data](#exporting-data)

---

## Getting Started

The `deploy/` directory contains scripts for installing and updating Training Tracker on a Debian-based Linux server, **LXC container, or VM**. Installing needs root privileges: on an LXC you are normally root already, while on a VM you typically log in as a regular user — in that case the scripts **automatically re-exec themselves under `sudo`**, so no manual elevation is required. (If `sudo` is not installed, they exit with a clear message.)

### How the application runs (privileges)

The **application itself does not run as root.** It runs as a dedicated unprivileged system account, `training-tracker`, created by the installer, under a sandboxed systemd unit (`NoNewPrivileges`, `ProtectSystem=strict`, an empty capability set, and a syscall filter). A login-handling web app has no business running as root.

That raises an obvious question: if the app is unprivileged, how does the in-app **"Update now"** button restart the service? The usual answers — a `sudoers` rule, a setuid helper, a polkit rule — all work by *granting the service user an escalation capability*. Each one is a new thing to scope correctly, and each depends on a package that may not be installed: minimal Debian LXC templates frequently ship **without `sudo` at all**, so a sudoers-based design silently breaks on exactly the platform this project targets.

Training Tracker takes a different approach. The service user is granted **nothing**:

1. The app asks for privileged work by writing `/opt/training-tracker/.update-request` — a file it already owns, containing one of three fixed strings.
2. A **root-owned systemd path unit** (`training-tracker-update.path`) notices the file and starts `training-tracker-update.service`.
3. That runs `deploy/update-agent.sh` as root, which treats the file as hostile input: it must be a regular file (not a symlink), owned by the service user, under 256 bytes, and its contents must match one of three literal strings. No path, branch name, or argument is ever taken from it — the only thing that crosses the boundary is *which of three things you wanted*.

This needs **no extra packages** beyond systemd and util-linux, and behaves identically on an LXC and a VM. `sudo` is used only by the human-invoked installer, never by the running service.

Privileges are also kept narrow *inside* the update itself. `git pull` and the service restart run as root; **`npm install`, the Prisma steps, the production build and `pg_dump` all drop to the service user**, so a compromised dependency's `postinstall` script never sees root. `deploy/` and `.git` stay root-owned (and `/opt/training-tracker` carries the sticky bit, so they cannot be renamed out of the way), which is what stops a compromised app from rewriting the very scripts root is about to execute.

### Upgrading from a pre-2.70 install

The updater performing a 2.69 → 2.70 upgrade *is 2.69's updater*. It knows nothing about service accounts or helper units, so it cannot install them while installing the release that introduces them. Completing the move therefore takes one more step:

- **With automatic updates enabled** — nothing to do. `deploy/auto-update.sh` runs as root every few minutes; it detects the half-migrated state, creates the service account, corrects ownership, installs the helper units and scheduled jobs, and restarts the app unprivileged. Logged to `/var/log/training-tracker/updates.log`.
- **Otherwise** — run `bash /opt/training-tracker/deploy/install.sh` once, **as root** (on an LXC you already are; on a VM prefix with `sudo`). It is idempotent and leaves your database and `.env` untouched.

Until one of those happens the app keeps running as root and the **in-app updater returns an error** rather than writing a request nothing would consume. From 2.70 onward every update applies its own deploy-layer changes, so this only ever applies to that one hop.

Migration also removes the pre-2.70 update/export entries the app used to write into root's crontab, which `/etc/cron.d/training-tracker` now supersedes. The **backup** schedule entry is left in place so backups are never silently disabled; re-saving the schedule in the app moves it to the service account's crontab.

> **If you change `PORT` to a value below 1024**, the unprivileged service will not be able to bind it. Add `AmbientCapabilities=CAP_NET_BIND_SERVICE` (and the matching `CapabilityBoundingSet`) to `deploy/training-tracker.service`, or — better — leave `PORT` alone and put a reverse proxy in front.

### Quick Install (curl)

Install Training Tracker on a fresh Debian-based system with a single command:

```bash
curl -sSL https://raw.githubusercontent.com/M3ntalBadg3r/Training-Tracker/master/deploy/install-remote.sh | bash
```

To install the **beta channel** (test builds, which move only when one is cut):

```bash
curl -sSL https://raw.githubusercontent.com/M3ntalBadg3r/Training-Tracker/master/deploy/install-remote.sh | bash -s -- --beta
```

To install the **dev channel** (tracks the `dev` branch continuously):

```bash
curl -sSL https://raw.githubusercontent.com/M3ntalBadg3r/Training-Tracker/master/deploy/install-remote.sh | bash -s -- --dev
```

This downloads the repository, installs all dependencies, sets up the database, and starts the application. On a VM where you are not root, pipe into `sudo` instead — `curl -sSL <url> | sudo bash` (a piped script has no file for the installer to re-exec, so the elevation must happen at the pipe). Append `-s -- --dev` after `sudo bash` for the dev channel.

### Installation Script

The installation script (`deploy/install.sh`) performs a complete, automated setup from a fresh Debian-based system. Run it from the project root:

```bash
bash deploy/install.sh
```

**What it does (10 steps):**

1. **Updates system packages** via `apt-get update`.
2. **Installs Node.js 22 LTS** from the NodeSource repository — the newest 22.x it carries. If a system-wide Node 22 or later is already present it is kept, but a packaged one below the Node.js security floor (see [Node.js security updates](#nodejs-security-updates)) is upgraded within its release line.
3. **Installs PostgreSQL** (if not already installed) and starts the service.
4. **Creates the database and user** — database `training_tracker`, user `tracker` with a **randomly generated password** (`openssl rand -hex 32`).
5. **Copies application files** to `/opt/training-tracker` (skipped if already running from that directory).
6. **Configures the `.env` file** — creates it if missing (or appends only the missing keys to an existing one) and **auto-generates strong random secrets** for `JWT_SECRET`, `ENCRYPTION_KEY`, and `CRON_SECRET`. It also **prompts** whether you use a public domain name (→ `APP_BASE_URL`) and whether you sit behind a reverse proxy (→ `TRUSTED_PROXIES`, asking for the proxy IP(s), default `127.0.0.1,::1`). On a non-interactive install (`curl | sudo bash` with no terminal) the prompts are skipped; you can preset them via environment variables instead, e.g. `APP_BASE_URL="https://tracker.example.com" bash deploy/install.sh`. Finally, when a system CA bundle is present it sets `NODE_EXTRA_CA_CERTS` so installs **behind an SSL-inspecting proxy/firewall** work (see below).
7. **Installs npm dependencies**, runs Prisma migrations, generates the Prisma client, and builds the application.
8. **Installs a systemd service** (`training-tracker.service`) so the application starts automatically on boot. Falls back to an init.d script if systemd is not available.
9. **Installs the scheduled jobs**, and turns on **automatic OS security updates** (`unattended-upgrades`) so PostgreSQL, OpenSSL and the rest of the system keep receiving the distribution's security fixes. It asks first (default yes); `UNATTENDED_UPGRADES=yes|no` answers in advance for a non-interactive install. A server whose apt configuration already switches them off explicitly is left as it is unless you answer yes. See [OS security updates](#os-security-updates).
10. **Prints the URL** plus a configuration summary — including the **generated database password** (save it; it is also stored in `.env`).

**Database credentials:** database `training_tracker`, user `tracker`, with a random password generated at install time and written to `DATABASE_URL` in `/opt/training-tracker/.env`. The generated password is printed in the install summary. To change it later, edit `/opt/training-tracker/.env` (and the PostgreSQL role) and restart the service.

> **Behind an SSL-inspecting firewall?** Node.js ignores the OS trust store and uses its own CA list, so even after importing your firewall's root cert into Debian, Prisma's engine download (and the app's outbound HTTPS) can fail with `self-signed certificate in certificate chain`. The installer fixes this automatically by setting `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt` in `.env` (which `systemd` injects at runtime, and the update scripts inherit). Make sure your firewall's root + intermediate certs are imported into the system store (`update-ca-certificates`) first. The update scripts also self-heal older installs that predate this.

### Update Script

The update script (`deploy/update.sh`) pulls the latest code and rebuilds the application with zero manual steps. Run it from anywhere:

```bash
bash deploy/update.sh
```

**What it does (5 steps):**

1. **Pulls latest changes** from the `main` branch via `git pull origin main`.
2. **Installs dependencies** — picks up any new or updated packages.
3. **Runs database migrations** — applies any new Prisma migrations and regenerates the client.
4. **Rebuilds the application** via `npm run build`.
5. **Restarts the service** using systemd (or init.d as fallback).

If the deployment directory is not a git repository (e.g. files were copied manually), the script will exit with an error at step 1. In that case, copy the updated files manually to `/opt/training-tracker` and run steps 2-5 yourself:

```bash
cd /opt/training-tracker
runuser -u training-tracker -- npm install
runuser -u training-tracker -- npx prisma migrate deploy
runuser -u training-tracker -- npx prisma generate
runuser -u training-tracker -- npm run build
systemctl restart training-tracker
```

Run the above as root. `runuser` is used rather than `sudo -u` deliberately: it comes from `util-linux`, which is always present, whereas `sudo` is frequently absent on a minimal LXC. The build steps run as the service account because they do not need — and should not have — root. Only the restart does.

### Service Management

Once installed, the application runs as a systemd service called `training-tracker`. Common commands:

```bash
# Check status
systemctl status training-tracker

# View live logs
journalctl -u training-tracker -f

# Restart the service
systemctl restart training-tracker

# Stop the service
systemctl stop training-tracker

# Start the service
systemctl start training-tracker
```

If systemd is not available (e.g. in some LXC containers), the init.d fallback is used instead:

```bash
/etc/init.d/training-tracker status
/etc/init.d/training-tracker restart
tail -f /var/log/training-tracker/app.log
```

The application runs on **port 3000** by default. To change the port, edit the `PORT` environment variable in `/opt/training-tracker/.env` or in the systemd service file at `/etc/systemd/system/training-tracker.service`, then restart the service.

### Troubleshooting

**After updating, a page is blank (or a button does nothing) and the browser
console shows "Refused to execute inline script"** — set `CSP_MODE=legacy` in
`.env` and restart. **No rebuild is required**; the setting is read on every
request:

```bash
echo 'CSP_MODE=legacy' >> /opt/training-tracker/.env
systemctl restart training-tracker
```

That restores the Content-Security-Policy used before this setting existed.
Confirm it took effect with:

```bash
curl -sI -H 'Accept: text/html' http://localhost:3000/login | grep -i content-security-policy
```

You should see `script-src 'self' 'unsafe-inline'`. If you would rather collect
detail than revert, `CSP_MODE=report-only` reports violations without blocking
anything — but note that **no policy is enforced at all** in that mode, not just
the script rules, so switch back as soon as you have what you need. `legacy` is
the setting to sit on if you need one for longer than a few minutes. Please report the console
message: a page that needs `legacy` is a bug worth fixing properly.

Checking this by hand with `curl` needs the `Accept: text/html` header. Without
it, `curl` is not treated as a browser page request and you will see the simpler
policy used for images and data — which looks like the nonce is missing when it
is not.

**Build fails with `Cannot find module '...lightningcss...node'` or
`...@tailwindcss/oxide...`** — On a host whose OS/architecture differs from the
one the committed `package-lock.json` was generated on (e.g. an ARM64 Debian VM
on Apple Silicon), the build can fail while compiling CSS. This is a known npm
bug ([npm/cli#4828](https://github.com/npm/cli/issues/4828)): a lockfile
generated elsewhere can leave a platform-native binary uninstalled. Two packages
are involved — `lightningcss` and `@tailwindcss/oxide` — and the install and
update scripts check both and reinstall automatically. To fix an existing
install manually, regenerate the lockfile for your platform:

```bash
cd /opt/training-tracker
runuser -u training-tracker -- rm -rf node_modules package-lock.json
runuser -u training-tracker -- npm install
runuser -u training-tracker -- npx prisma generate
runuser -u training-tracker -- npm run build
systemctl restart training-tracker
```

**`npm install` fails to fetch the spreadsheet engine (`cdn.sheetjs.com`)** — The
spreadsheet engine behind every Excel import and export is installed from the
vendor's own CDN rather than the npm registry, because the registry copy is
frozen on an old release with two known security advisories. Installs and
updates therefore need outbound HTTPS to **`cdn.sheetjs.com`** as well as
`registry.npmjs.org`. If your firewall or proxy allow-lists hosts, add it — the
symptom is `npm install` failing on the `xlsx` package with a network or
certificate error. This also applies whenever the lockfile is regenerated (see
the previous entry), since that re-downloads the package.

**Update fails at step 5 (Building application), with `Killed` or with a
Turbopack panic** — Usually the Linux out-of-memory (OOM) killer terminating
`next build`. Next.js 16's production build uses **Turbopack**, which allocates
native memory, so Node's `--max-old-space-size` won't help — you need more
available memory. This is common on small VMs and containers (especially 1–2 GB
instances). We recommend at least **4 GB of RAM**.

The OOM kill does not always announce itself. Turbopack runs the CSS/Tailwind
step in a child process, and when the kernel takes *that* process the build
reports only that it lost contact with it — pointing at `globals.css`, the one
file that goes through PostCSS:

```
[project]/src/app/globals.css [app-client] (css)
 - Execution of evaluate_webpack_loader failed
 - failed to receive message / reading packet length / unexpected end of file
```

The updater handles this for you: it measures available memory before step 5 and
stops the app for the duration of the build when memory is tight, and if a build
fails anyway it stops the app, clears the build cache and retries once. If both
attempts fail it rolls back and reports *why* — the Updates page names memory or
the native build engine rather than just "Build failed", and the full build
output plus any Turbopack panic dump is saved to
`/opt/training-tracker/.update-log` (which survives a reboot, unlike the
`/tmp/next-panic-*.log` the build itself writes).

To give the build more room on a VM, add a swapfile:

```bash
sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab   # persist across reboots
```

On an **unprivileged LXC container** `swapon` is not permitted inside the
container — raise the container's memory allocation on the host instead.

Then re-run the update. The rollback is automatic and safe, so a killed build
leaves your previous version running and unaffected. You can override the memory
threshold the updater uses (default 2048 MB) by setting `TT_BUILD_MIN_MB` in
`/opt/training-tracker/.env`.

---

## Authentication & Users

Training Tracker requires authentication to access. On first launch (when no users exist), a setup wizard guides you through creating the initial administrator account.

### Roles

| Role | Access |
|------|--------|
| **SuperAdmin** | Full system access — companies, users, training/region catalogs, backup, cleanup, updates. Sees data for every company. The first user created during setup is a SuperAdmin. |
| **Admin** | Scoped to one or more assigned companies. Can edit students, training records, run imports, and manage scheduled exports, offerings, Country Sets and partner specific program settings for those companies, but cannot manage users, companies, or system-level catalogs. |
| **User** | Read-only access to Dashboard, Students, Training, Reports, and Programs — limited to their assigned companies. No edit/delete actions. |

### Companies

Training Tracker is multi-company: every student belongs to exactly one company, and Admin/User accounts see only the companies they have been granted access to. SuperAdmins manage the company list at **Admin → Companies** and assign companies to users via **Admin → Users**. The Companies list is searched (any part of the name), sorted (by name or student count — click a column heading) and paged on the server, so it stays fast with tens of thousands of companies; the search, sort and page are kept in the page address, so pressing **Back** after leaving the page restores the list as you left it. A global **Company** dropdown in the page header filters the dashboard, students list, training, reports, and programs to the selected company; SuperAdmins also have an **All companies** option. Two areas are the exception: the partner-program dashboards and Compliance Planning report on **one company at a time** — compliance figures added up across companies would not mean anything — so under **All companies** they ask you to choose one instead of showing a plan. The selection is remembered in your browser. The header switcher, and every other company field (user and API-key access lists, scheduled exports, imports, offerings, country sets, the student forms), is **type-to-search**: start typing part of a company's name and pick it from the matches — at most 50 are listed at once, with a count of how many more match, so the controls stay usable on an install with tens of thousands of companies. Fields that take several companies show the chosen ones as removable chips above the search. Imports require a Company column or a per-import default company; SuperAdmins can auto-create new companies on the fly during import.

### Login

Navigate to any page and you will be redirected to the login screen. Enter your username and password. If MFA is enabled on your account, you will be prompted for a 6-digit code from your authenticator app. Usernames are **case-insensitive** — `Alice`, `alice`, and `ALICE` all match the same account.

The login screen shows the application name and logo, both configurable (and individually hideable) under **Admin → System Settings → Branding**. It does **not** display the version number — the running version is shown in the sidebar footer and on the **About** page instead, so it isn't exposed to anyone who hasn't signed in.

#### Brute-force protection

Login and the other credential endpoints are defended on two levels, both backed
by a **persistent, shared** rate-limit store (the counters live in the database, so
limits survive a server restart and are shared across instances):

- **Per-IP throttling** — login is capped at 10 attempts per 15 minutes per client
  IP; setup, MFA verification, password change and admin password reset have their
  own limits. Over-limit requests get an HTTP `429` with a `Retry-After` header.
  Behind a reverse proxy, set `TRUSTED_PROXIES` so the real client IP is used.
- **Per-account lockout with escalating backoff** — after 5 consecutive failed
  logins (wrong password *or* wrong MFA code) for the same account, that account is
  temporarily locked. The lock window grows with each further failure (1 → 2 → 5 →
  15 → 30 minutes) and any successful login clears it. This slows distributed /
  credential-stuffing attacks that spread guesses across many IPs, which per-IP
  limits alone can't catch. During a lock even the correct password is refused
  until it expires; the message is deliberately generic so it can't be used to tell
  whether an account exists.

The read-only public API additionally throttles **invalid API-key attempts** per IP
(20 failures per 5 minutes) on top of the existing 120-requests-per-minute per-key
budget.

#### Viewing and clearing failed attempts

SuperAdmins can review rejected attempts and lift blocks:

- **Admin → Users** has a **Failed login attempts** panel listing recent failed
  logins (username tried — including made-up ones from spray attacks — source IP,
  reason, and time). Currently **locked accounts** show a *Locked* badge with an
  **Unlock** button, and **blocked IPs** can be cleared with **Unblock IP**.
- **Admin → API Keys** has a **Failed API attempts** panel listing rejected public-API
  requests (a masked prefix of the key that was tried, plus the key's name if it
  matched a known disabled/revoked/expired key), with **Unblock IP** to clear a
  throttled address.

Unlocking a user resets its lockout immediately; unblocking an IP clears its rate-limit
throttle. The attempt log is kept for 30 days and pruned automatically.

### My Account

Click **My Account** in the sidebar to view your profile and manage MFA settings.

#### Changing your password

Changing your password **signs you out everywhere else**. The browser you make
the change in stays signed in; every other session on that account — another
computer, a phone, a browser you forgot to sign out of — is ended the next time
it makes a request. That is deliberate: if you are changing your password
because you think someone else has it, the change now ends their session too
rather than leaving it valid until it happens to time out.

### About page

Click **About** in the sidebar footer (between Night Mode and Sign out) to open the **About** page (titled with your configured application name). It shows a short description of the application, the **current version** you're running, the developer credit, and quick links to the **release notes** and the **GitHub repository** (both open in a new tab).

### Multi-Factor Authentication (MFA)

Any user can enable TOTP-based MFA from **My Account**. Click **Enable MFA**, scan the QR code with your authenticator app (Google Authenticator, Authy, Microsoft Authenticator, etc.), and enter the verification code. Once enabled, login requires a 6-digit code from your authenticator app. You can disable MFA from the same page (requires your password). Admins can also disable MFA for any user via **Admin > Users**.

#### Forcing MFA enrolment

SuperAdmins can require MFA enrolment for individual users:

- **At first login** — When creating a user via **Admin → Users → Add User**, the **Require MFA at first login** checkbox is enabled by default. The new user's first session will be locked to a chromeless `/setup-mfa` page until they enrol in TOTP MFA.
- **At next login** — In the **Edit User** modal, tick **Require MFA at next login** to flip the same flag on an existing user. Their next login will be locked to `/setup-mfa`.

The lock is enforced server-side, in two independent places: the user receives a session cookie that the proxy treats as valid only for the MFA enrolment routes, **and** the API endpoints themselves refuse a half-enrolled session rather than relying on the proxy having already turned it away. Every other page and API returns 403 / redirects to `/setup-mfa` until enrolment completes.

### Last login tracking

The **Admin → Users** table shows two new columns: **Last login** (date + time, in 24h format) and **Last IP** (the source IP, taken from `X-Forwarded-For`). Both are updated on every successful login.

### First-Run Setup

On a fresh installation with no users in the database, all routes redirect to `/setup`. Fill in a username, display name, and password to create the first Admin account, then log in normally.

### Environment Variables

The `.env` file requires:

**These are checked when the application starts.** Anything missing or
malformed is named in the startup log (`journalctl -u training-tracker` on a
systemd host) together with what to set and where. A correctly configured
install logs just one line, stating which addresses it treats as reverse
proxies — see the `TRUSTED_PROXIES` note below for why that one is always
printed.

`DATABASE_URL` and `JWT_SECRET` are treated as fatal. Without either the app
cannot serve a single authenticated request, so it stops and says why, rather
than answering unexplained 500s the first time somebody tries to log in. Note
what that looks like in practice: the service **stays running and the port
stays open** — static files are still served, so a simple "is the port up?"
health check will report the site as healthy — but every real page returns an
error, with the reason repeated in the log. Do not judge a failed start by the
service status; read the log. Everything else is a warning: the app runs, but
something is quietly not doing its job.

Two of those warnings were previously invisible and are worth calling out:
without `ENCRYPTION_KEY` the secrets meant to be encrypted at rest are written
to the database **in plaintext**, and without `CRON_SECRET` every scheduled
backup, export and credential check is rejected exactly as a forged request
would be — so the jobs simply never run.

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `DATABASE_POOL_MAX` | *(Optional)* Maximum PostgreSQL connections in the app's connection pool. Defaults to `20`. Raise it when many users run heavy reports at once (ensure PostgreSQL's `max_connections` has headroom); lower it on very small servers. |
| `REPORT_CACHE_TTL_MS` | *(Optional)* Lifetime, in milliseconds, of the short in-memory cache in front of the expensive dashboard/report/program-compliance pages. Defaults to `30000` (30 s). While an entry is fresh, concurrent viewers of the same page share one computation instead of each re-querying the database; the cache is also cleared immediately whenever the underlying data is edited or imported, so results stay current after a change. Set to `0` to disable caching entirely. |
| `REPORT_CACHE_MAX_ENTRIES` | *(Optional)* Maximum number of entries that cache holds per server process. Defaults to `500`; when full, the least recently used entry is evicted. Only a positive whole number is accepted — `0` or an invalid value means the default, never "unlimited" (use `REPORT_CACHE_TTL_MS=0` to turn caching off). |
| `JWT_SECRET` | Secret key for JWT token signing (minimum 32 characters required). **Checked at startup; missing or too short stops the app.** |
| `ENCRYPTION_KEY` | 64-character hex string (32 bytes) used to encrypt secrets at rest — TOTP shared secrets and OAuth/SMTP credentials — and backup archives. Generate with `openssl rand -hex 32`. **If it is unset or not valid hex, those secrets are stored in the database in plaintext**; the startup check warns, but only setting the key fixes it. **After enabling**, a SuperAdmin must POST `/api/admin/security/encrypt-secrets` once to seal any pre-existing rows. |
| `CRON_SECRET` | *(Optional)* Required only when using the auto-backup / auto-export / credential-check shell scripts. Generate with `openssl rand -hex 32`. Each scheduled request is signed for one endpoint, with a timestamp and a one-time value, so a signature cannot be captured and reused. Without it those requests are rejected identically to a forged one, so the scheduled jobs never run — the startup check warns when it is absent. |
| `APP_BASE_URL` | *(Recommended in production)* Canonical externally-resolvable origin (e.g. `https://tracker.example.com`). Used to build OAuth redirect URIs without trusting `X-Forwarded-Host` headers, and to decide whether the auth cookie is marked `Secure` (an `https://` value marks it Secure; otherwise the cookie's Secure flag follows the request protocol, so plain-HTTP LAN access still works). |
| `TRUSTED_PROXIES` | *(Recommended in production)* Comma-separated list of trusted reverse-proxy IPs whose `X-Forwarded-For` entries are stripped when extracting the real client IP for rate limiting. Defaults to `127.0.0.1,::1`. Only plain IPv4/IPv6 literals are matched — **CIDR ranges and hostnames are not supported** and are ignored with a warning. Equivalent spellings of one IPv6 address are matched (`::1` and `0:0:0:0:0:0:0:1`), but an IPv4-mapped address is a different value: `::ffff:127.0.0.1` does **not** match a `127.0.0.1` entry, so list both spellings if your proxy presents the mapped form. See the note below on why an incorrect value here is quiet. |
| `NODE_EXTRA_CA_CERTS` | *(Optional)* Path to a CA bundle Node should trust in addition to its built-ins — set this when running behind an SSL-inspecting proxy/firewall so Prisma engine downloads and outbound HTTPS succeed. The installer sets it to `/etc/ssl/certs/ca-certificates.crt` automatically on Debian. |
| `EXPORT_ROOT` | *(Optional)* Folder that scheduled exports delivered to the local filesystem may write into. Defaults to `<app dir>/exports` (i.e. `/opt/training-tracker/exports` on a standard install). A schedule pointing anywhere else is refused. On a systemd host, a value outside `/opt/training-tracker` also needs a matching `ReadWritePaths=` drop-in. |
| `CLOUD_EXPORT_PROVIDERS` | *(Optional)* Which cloud destinations scheduled exports may use: `google-drive`, `box`, `onedrive` (comma-separated), or `all` / `none`. **Off by default.** Left out entirely, any cloud provider already configured on an upgraded install stays on and the rest are off; once set, it alone decides. A **restart, not a rebuild**. See [Cloud export destinations](#cloud-export-destinations-off-by-default). |
| `BACKUP_ROOT` | *(Optional)* Folder that backup archives are written to, and the only tree the folder picker on the Backup page can browse. Defaults to `<app dir>/backups`, with the same `ReadWritePaths=` caveat as `EXPORT_ROOT`. |
| `CSP_MODE` | *(Optional)* How strictly the Content-Security-Policy is applied — the browser rule deciding which scripts a page may run. `enforce` (the default) allows only scripts Training Tracker itself put on the page, which is what stops an injected `<script>` from running. `report-only` applies the same rules but merely reports violations to the browser console instead of blocking — useful for finding out *which* script is at fault, but **no policy is enforced at all while it is on**, so treat it as a short diagnostic window and not as a safer middle setting. (Page framing, content-type sniffing, referrer and permissions protections are unaffected — those are sent separately — but script, form, plugin and connection restrictions all lapse.) If you need to run this way for more than a few minutes, use `legacy` instead: it is looser than the default but it does enforce. `legacy` restores the older, looser policy. Read on every request, so a change takes a **restart, not a rebuild**. |
| `GITHUB_TOKEN` | *(Optional)* GitHub personal access token — required for update checks **and git pulls** on private repositories |

#### Why `TRUSTED_PROXIES` deserves a second look

Per-IP rate limiting (failed logins, invalid API keys) is only as good as the
client address behind it, and that address is read from `X-Forwarded-For`. Two
misconfigurations collapse every client into a single shared bucket, so one
person's failed logins can throttle everybody:

- **Nothing in front of the app sets `X-Forwarded-For`**, or a proxy appends
  something that is not an address (Squid with `forwarded_for off` appends the
  literal `unknown`). Detected: the app logs a warning once, the first time it
  happens. In the second case the app deliberately stops reading the list at
  the unreadable entry rather than falling back to whatever a client put
  earlier in it, which would let callers choose their own rate-limit bucket, or
  somebody else's.
- **Your reverse proxy's address is not in `TRUSTED_PROXIES`.** *Not* detected,
  and it cannot be: with a single proxy that sets the header, the last entry in
  the list legitimately *is* the client, so a correct deployment and this
  mistake look identical from inside the application. Nothing here claims to
  catch it. Instead, **every production start logs the addresses it is actually
  trusting** — set or not — so there is always a line to compare against your
  real topology. That line is produced by the same code that performs the
  attribution, so it cannot drift from what the application actually does. It
  is the only check there is; read it.

Leaving the setting **blank** is not the same as listing nothing: a blank or
whitespace-only value falls back to the loopback default. Trusting nothing
would make your proxy's own address the answer for every client — the very
collapse described above.

A reverse proxy on the same machine as the app is covered by the loopback
default and needs no configuration.

Upgrading note: clients previously recorded under an IPv4-mapped form
(`::ffff:198.51.100.7`) now normalise to the plain IPv6 spelling, so a handful
of live rate-limit counters reset once on the first start after upgrading.
Nothing else is affected.

#### Setting up GITHUB_TOKEN

If your Training Tracker repository is **private**, you need a GitHub personal access token. It is used for:
- Checking for new releases (admin **Updates** page and `deploy/check-update.sh`)
- Authenticating `git pull` during updates (`deploy/perform-update.sh` and `deploy/update.sh`)

1. Go to [GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens](https://github.com/settings/tokens?type=beta)
2. Click **Generate new token**
3. Give it a descriptive name (e.g. "Training Tracker Updates")
4. Under **Repository access**, select **Only select repositories** and choose your Training Tracker repo
5. Under **Permissions > Repository permissions**, set **Contents** to **Read-only**
6. Click **Generate token** and copy the value

Add it to your `.env` file:

```env
GITHUB_TOKEN="github_pat_your_token_here"
```

Then restart the application for the change to take effect.

**Fresh install on a private repo:** Pass `GITHUB_TOKEN` as an environment variable when running the install script and it will be used for the initial clone and persisted to `.env` automatically:

```bash
GITHUB_TOKEN="github_pat_your_token_here" bash -s -- [--dev] < install-remote.sh
```

**Existing install with a broken git remote URL:** If updates are failing with `could not read Password for 'https://ghp_…@github.com'`, the git remote was set with a malformed URL (token in the username slot). Fix it once with:

```bash
source /opt/training-tracker/.env
git -C /opt/training-tracker remote set-url origin \
  "https://x-access-token:${GITHUB_TOKEN}@github.com/M3ntalBadg3r/Training-Tracker.git"
```

After that first successful update, the update scripts will automatically keep the remote URL in sync with the `GITHUB_TOKEN` value in `.env`, so you never need to set it manually again.

**Two checks the update runs before it fetches anything.** `GITHUB_TOKEN` is
used only to authenticate the update pull, and must look like a GitHub token —
letters, digits, `_`, `.` and `-` only. If the value in `.env` contains anything
else, the update **stops with an error naming the variable** rather than using
it. The update also refuses to run when the repository's `origin` remote does
not point at `github.com`.

Both are there because `.env` is group-writable by the unprivileged account the
application runs under (it needs to rewrite `UPDATE_CHANNEL` when you switch
release channels), so neither value is trusted to be well-formed just because it
is stored. Standard installations never see either message. If you do, the fix
is to correct the value in `.env`, or to point `origin` back at github.com —
updating from a self-hosted mirror is not supported, and such an installation
could not receive update notifications in any case.

---

## Dashboard

The Dashboard is the default landing page and provides an at-a-glance overview of all training activity.

### Update Notifications

When a newer release is available, **SuperAdmins** see a dismissible blue banner at the top of the Dashboard linking to **Admin → Updates**. Dismissing it hides the banner for the current browser session; it reappears in a new session or as soon as an even newer release is published. Admins and Users do not see this banner.

### Night Mode

Click the **Moon** icon in the sidebar to toggle night (dark) mode. Click the **Sun** icon to switch back to light mode. Your preference is saved in the browser and persists across sessions.

### Mobile & Small Screens

The interface is responsive. On phones and other narrow screens the sidebar is
hidden and replaced by a **☰ menu button** in the top bar — tap it to slide the
full navigation in, and tap a link, the ✕, or anywhere outside the menu to close
it. On tablets and desktops the sidebar stays docked as before (with its
collapse toggle). Wide report and admin tables scroll horizontally so no columns
or row controls are cut off, and pop-up dialogs fit the screen and scroll
internally when tall.

### Geographic Filter

Use the cascading **Theatre → Region → Country** dropdowns in the top-right corner to filter all metrics and charts by geography. Leave all three on **All …** for a global view, or narrow down: picking a theatre limits the region choices, and picking a region limits the country choices (changing a higher level resets the ones below it). Previously selected scopes are cached for instant switching.

### Active / Inactive Filter

By default the Dashboard counts only **active** (non-expired) training — so the metric cards and charts reflect currently-valid certifications, accreditations, ILTs and OLX. Tick **Include expired (inactive)** next to the geographic filter to also count expired completions. The choice is cached alongside the geographic scope for instant switching.

### Metric Cards

Five summary cards are displayed at the top. The four "earned" cards (Certifications, Accreditations, ILT, OLX) show the total number of completions of that type as the headline figure, plus a smaller **"Held by N students"** sub-metric underneath — the number of distinct students who have at least one completion of that type. The two lines together give a quick read of both depth (records) and breadth (reach).

| Metric | Description |
|--------|-------------|
| **Total Students** | Number of students in the system |
| **Certifications Earned** | Total certification completions across all students, with a sub-metric of distinct students holding any certification |
| **Accreditations Earned** | Total accreditation completions across all students, with a sub-metric of distinct students holding any accreditation |
| **Instructor-Led Trainings** | Total ILT completions across all students, with a sub-metric of distinct students who have attended any ILT |
| **OLX Completed** | Total OLX completions, with a sub-metric of distinct students who have completed any OLX. An OLX is "completed" once a student has completed every sub-item, or directly for single-item OLX entries. Sub-items are counted by **Full Title**, so where one appears under several Training Titles — the different spellings it arrived under in an import — completing any one of them counts. |

### Charts

| Chart | Type | Description |
|-------|------|-------------|
| **By Product Type** | Bar chart | Breakdown of Certifications, Accreditations, and ILT by product type (the admin-managed product type list) |
| **By Function** | Bar chart | Breakdown by function (Sales, Pre-Sales, Deployments) |
| **Expiring Soon** | Bar chart | Number of trainings expiring within 1, 3, and 6 months |
| **Currently Expired** | Bar chart | All certifications & trainings that have already lapsed, bucketed by how long ago they expired |
| **Achievement Over Time** | Line chart | Trend of completions over a selectable range (1/3/6/12 months or custom), with prior-period comparison |

Each chart is clickable — clicking a chart navigates to its corresponding detailed report in the **Reports** section.

---

## Students

### Student List

Navigate to **Students** in the sidebar to view all students in a table with columns:

- Full Name
- Email
- Theatre
- Region
- Country

The list is searched, filtered, sorted and paged **on the server**, so it stays quick with tens of thousands of students: search and the column filters always run across every student in scope, not just the page you are looking at. Search covers Full Name and Email (they have no filter dropdown of their own); Theatre, Region, Country and — under **All companies** — Company offer exact-match filter dropdowns listing the values present among your students. The Company filter is not offered when more than 500 companies are in scope; pick the company in the header switcher instead. Changing the search, a filter or the sort returns you to page 1.

Click **View** on any row to open the student's detailed record. The table's search, column filters, sort order and page are mirrored to the URL, so opening a student and pressing **Back** restores the list exactly as you left it. The page header shows a **Last imported** date/time for the **company currently selected** in the header switcher (or the most recent import system-wide when **All companies** is selected); if the selected company has never been imported, the line is blank. Admins can click **Add Student** in the page header to create a student manually (Full Name, Email, Company, Country) without running an import. Country is a dropdown limited to entries in **Region Data** that have a Theatre assigned — Theatre and Region are auto-derived from the chosen country and shown read-only. To use a country that doesn't appear in the dropdown, ask a SuperAdmin to add it (with a Theatre) on the Region Data page first.

### Student Detail

The student detail page shows:

- **Contact Information** — Full Name, Email, Theatre, Country, Region, and the student's **Company** (shown in the sub-line under their name). Click **Edit** to modify Full Name, Email, Country, or Company. Theatre and Region are auto-derived from the selected country (read-only); the Company dropdown lists the companies you have access to (changing it moves the student to that company). If the student's current country has no Theatre set in Region Data, the dropdown shows it with a short "⚠ no theatre" marker (and the Theatre box explains it) — switch to a configured country, or ask a SuperAdmin to set the Theatre in Region Data. A country that already has a Theatre is never flagged. Changes are previewed in a confirmation modal before saving.
- **Summary Badges** — Counts of active Certifications, Accreditations, Instructor-Led Trainings, and OLX completed, plus an **Expiring in 6 Months** badge counting the student's active Certifications and Accreditations whose expiry falls within the next six months.
- **Achievement Over Time** — A chart of the student's completed training per month across their full history.
- **Training Records** — A table of all trainings completed by the student, including Title (with link if available), Type, Product, Function, Completed Date, Expiry Date, and Active status.

While in edit mode, admins can also:

- **Add Training** — Pick a training from the catalog and a completed date. If the chosen training maps to multiple internal training titles, a second selector appears to disambiguate. Expiry is auto-set to two years after the completed date.
- **Edit** any row — Adjust the completed date; expiry is recalculated automatically.
- **Remove** any row — Queues the row for deletion when Save is clicked.
- **Delete Student** — Permanently removes the student and all of their training records, after a confirmation popup.

---

## Training Catalog

Navigate to **Training** in the sidebar to browse all available training programs.

The table displays:

- Full Title
- Training Type (Certification, Accreditation, Instructor-Led Training, OLX, or OLX Sub-Item)
- Product Type
- Function
- Link (if available)
- Students Taken (count of unique students who completed this training)

Filter the catalogue by **Theatre**, **Region**, **Country**, and **Active only** (restrict Students Taken to students whose training has not expired). The table's own search box, column filters, and sort order are also mirrored to the URL, so navigating into a training and pressing **Back** restores everything — page-level filters and table state. Use the **Export** button to download the **currently visible** rows (i.e. after every filter, search, and sort is applied) as CSV, Excel, or PDF — the menu offers two variants: **Catalogue** (one row per training, like the table view) and **Catalogue with students** (one row per training × student, useful for handing a partner / manager a full holders list).

Click **View Students** on any row to see which students have completed that training.

---

## Student Data (Import & Export)

Navigate to **Admin → Student Data** in the sidebar to bulk-import student training records from CSV or Excel files, or to export them. (This page used to be called **Import**; the old `/admin/import` address still redirects here.)

### Export

Click **Export** in the page header and choose **CSV** or **Excel** to download every training record for the company selected in the header switcher (or every company you can see, under **All companies**). There is one row per completion, with the columns `Full Name`, `Email Address`, `Company`, `Country`, `Theatre`, `Cert/Training` and `Completed Date` — the import's own field names, so the file maps itself automatically when imported again here or on another system — followed by `Full Title`, `Training Type` and `Expiry Date` for reference (the import ignores those). Dates are written as `yyyy-mm-dd`, which every system reads the same way whatever its date format setting.

Two things are deliberately not in the export:

- **OLX completions that the system works out itself** — a parent OLX is completed automatically once all its sub-items are held, so only the sub-item rows are exported, and importing them rebuilds the parent. An OLX with no sub-items is an ordinary completion and is included.
- **Students with no training records** — the import needs a training and a completed date on every row, so such a student could not be imported again.

Re-importing an export into the system it came from changes nothing: every row is recognised as a duplicate and counted as skipped.

### Import Workflow

1. **Upload** — Drag and drop or click to select a `.csv`, `.xls`, or `.xlsx` file.
2. **Column Mapping** — The system auto-maps columns where possible, recognising common header variants (e.g. `Email`/`Email Address`/`Student Email`, `Theatre`/`Theater`/`Acct Theatre`, `Country`/`Billing Country`, `Completed Date`/`Completion date`/`Date Completed`, `Full Name`/`Student Name`, and `Cert/Training`/`Title`/`ILT Name`/`Cert`/`Test`). The alias list is editable by SuperAdmins at **System Settings → Import Aliases**, so new CSV/Excel header variants can be added without a code change. Manually adjust any unmatched columns. The name dropdowns and preview columns adapt to the file: if it has only a **Full Name** column the First/Last fields are hidden, if it has **First Name** + **Last Name** (no full name) the Full Name field is hidden, and if it has both (or neither) all are shown. Required fields are:
   - Name — map **either** a single **Full Name** column **or** both **First Name** and **Last Name** (split names are merged into one record)
   - Email Address
   - Theatre
   - Country
   - Cert/Training
   - Completed Date
3. **Processing** — The system imports the data, creating students and training records as needed.
4. **Summary** — A summary shows counts of students created/updated, trainings imported/skipped, and any errors.

### Data Cleansing (Automatic)

During import, the following cleansing rules are applied automatically:

- **Email** — Converted to lowercase.
- **Full Name** — Leading/trailing spaces are removed and each word is capitalised (e.g. `jOHN sMITH` becomes `John Smith`).
- **First Name + Last Name** — When the file maps separate First Name and Last Name columns instead of a Full Name, the two are merged (`John` + `Smith` → `John Smith`) and capitalised the same way. If a row also has a Full Name value, that explicit value wins for that row.
- **Empty Full Name** — If no name value is present for a row, the system looks at the email address. If the local part (before the `@`) contains two words separated by a full stop (e.g. `jane.doe@company.com`), it uses those as the name (`Jane Doe`). Otherwise, the full email address is used as the name.

### Date Format Detection

Dates in the file are parsed strictly against the **system default date format** (set in **Admin → System Settings**). The import inspects the **text** date cells in the Completed Date column before committing any rows — native Excel date cells are already unambiguous and take no part in this (see *Native Excel dates* below):

- **Match** — every text cell fits the system default. The import runs silently.
- **Nothing to decide** — the column holds no text date cells at all (typically an Excel file whose dates are real date cells). No format has to be chosen, so the summary says nothing about date formats.
- **Ambiguous** — every text cell happens to fit both `DD/MM/YYYY` and `MM/DD/YYYY` (e.g. all days are 1–12). The import runs using the system default and adds a single line to the summary so you know the file couldn't be disambiguated. If the column mixed text dates with native Excel dates, that line names how many cells it is describing.
- **Mismatch** — at least one text cell forces the other format (e.g. month=15 in a system set to `DD/MM/YYYY`). The import pauses and shows a modal: **"This file looks like MM/DD/YYYY. Use it for this import?"** Accept to override for that import only; cancel and either fix the file or change the system default.
- **Internal conflict** — different text cells force different formats (some `13/01/2025`, others `01/15/2025`). The import is rejected; clean the file and retry.

Rows that fail to parse against the chosen format are reported per-row with the expected format in the error message, rather than silently producing a wrong-date row.

**Native Excel dates:** When importing `.xlsx`/`.xls`, cells that Excel stores as real dates (rather than text) are read by their true underlying value and converted automatically — regardless of how they happen to be displayed in the sheet (e.g. `m/d/yy`, or an unformatted serial like `46147`). These never need the format prompt because their value is unambiguous. The format detection above therefore only applies to genuine **text** date cells (and all CSV cells).

**Day/month-swapped Excel dates:** Opening and re-saving an `MM/DD` file in an Excel set to a `DD/MM` locale can silently transpose the day and month of its native date cells (e.g. a true `2026-01-12` becomes a stored `2026-12-01`, landing in the future). The import detects this by its symptom — any native date cell in the Completed Date column that decodes to a **future** date which swapping the day and month would fix — and pauses to show a confirmation modal with sample corrections (`stored → corrected`). Choose **Yes, correct them** to repair the transposed dates, or **Import as-is** if the dates are genuinely correct. On confirm, each native date cell is swapped only when the corrected value is valid and not in the future, so **mixed files** (genuinely-correct recent dates sitting alongside swapped historical ones) are handled — recent dates and any cell whose day is above 12 are left untouched. Text date cells are unaffected and still flow through the format detection above.

---

## Reports

Navigate to **Reports** in the sidebar. Each report follows the same shape: a four-card **KPI strip** at the top, a **chart row** above the table, then a **filtered, groupable table** with CSV / Excel / PDF export. Charts are interactive — clicking a bar, segment, or month drills the table down to that slice. **PDF exports can include the report's KPI cards and charts** (see [Exporting Data](#exporting-data)); CSV and Excel exports remain tabular (the original column shapes for the existing five reports are unchanged so scheduled exports keep working).

### Common Features

- **Theatre / Region / Country filters** — a cascading scope selector narrows the whole report to a chosen geography. Picking a theatre limits the region list to that theatre; picking a region limits the country list; changing a higher level resets the ones below it. Leave them on "All" to see everything.
- **Group by** — toggle theatre / region / country grouping on the table. The hierarchy rolls up: country → region → theatre, with a fallback to theatre when a student's region is missing or `unknown`.
- **Sortable columns** — every report table sorts by clicking a column header (click again to reverse; an ▲/▼ arrow marks the active column). Tables default to Full Name A–Z (or the report's natural primary column), and when grouping is on, rows sort within each theatre / region / country group.
- **Back-navigation restores your view** — on the reports and the Students / Training lists, your filters, search, grouping, sort, page number and page size are kept in the page's web address, so clicking into a record and pressing your browser's Back button returns you to the list exactly as you left it. You can also copy the address to bookmark or share a specific filtered view.
- **Date-range picker** — limit results to a window (where applicable) with presets for Last 30 / 90 days, Last 12 months, Year to date, and All time.
- **Drill-down** — click a chart segment to apply that as a table filter; a small "Clear filter" link appears next to the chart while active.
- **Dark mode** — chart axes, gridlines, and tooltips adapt automatically alongside the rest of the app.

### By Product Type

Stacked bar of Certifications / Accreditations / ILTs per product, plus an active-vs-expired donut. Drill in by clicking a bar. Tick **Count people, not records (active holders)** to switch the chart and KPI cards from raw record counts to the number of distinct people who currently hold an active cert/training — so a learner with several certifications in one product type is counted once per type rather than inflating the totals. The report is computed on the server and the detail table is **paginated** — page through the results with the controls beneath the table, while the charts, KPI cards and exports always reflect the full filtered set.

### By Function

Same shape as By Product Type, with the function dimension (Sales, Pre-Sales, Deployments) instead — including the same **Count people, not records (active holders)** toggle. Like By Product Type, it is computed on the server with a **paginated** detail table, while charts, KPI cards and exports reflect the full filtered set.

### Expiring Soon

Horizon bar showing records expiring within 1 / 3 / 6 / 12 months, plus a stacked theatre × month bar showing where expiry pressure clusters. Filter window is selectable up to 12 months. The report is computed on the server and the detail table is **paginated** — page through the results with the controls beneath the table, while the charts, KPI cards and exports always reflect the full filtered set.

### Currently Expired

Every certification & training whose latest completion has *already* lapsed — the inverse of Expiring Soon. Records are bucketed by how long ago they expired (≤ 1 month, 1–3, 3–6, 6–12, > 12 months) with a stacked bar by training type (click a band to filter the table) and an "Expired by Theatre" chart. The **Lapsed** dropdown narrows the whole report to a recent window — **Lapsed Any Time** (the default, everything ever), or lapsed within the last **3 / 6 / 12 months** — so you can focus on renewals still worth chasing instead of years of history. The window applies to the charts, KPI cards, subtotals, table and exports alike, and its edges line up exactly with the chart bands (pick 3 months and the "1–3 months" band is the last populated one, summing to the total). If you have clicked a band that falls outside the window you choose, the band filter clears itself rather than leaving an empty report. Group by theatre/region/country, search by name/email, and export to CSV/Excel/PDF. Retired (legacy) certifications are shown by default; tick **Exclude retired (legacy) certifications** to hide them. The report is computed on the server and the detail table is **paginated** — page through the results with the controls beneath the table, while the charts, KPI cards and exports always reflect the full filtered set. Also available as a scheduled export.

### Achievement Over Time

Area chart of completions with a dashed prior-period comparison line, beside a top-10 bar chart of the most-completed trainings (coloured by product type). Pick a preset time range (12, 6, 3, or 1 month) or a custom date range; the chart automatically buckets by day, week, or month depending on the window length. Click a bucket to filter the table to that day/week/month. Type and theatre filters update the chart as well as the table. The report is computed on the server and the detail table is **paginated** — page through the results with the controls beneath the table, while the chart, KPI cards and exports always reflect the full filtered set.

### Trained But Not Certified

Identifies students who have completed an **Instructor-Led Training** or an **OLX** (full sub-item set) but have **not** obtained the associated **Certification** (mapping configured in **Admin > Training Data**). Includes a gap-by-product chart and a top-buckets bar showing which theatres / regions / countries have the most gaps. The report is computed on the server and the detail table is **paginated** — page through the results with the controls beneath the table, while the charts, KPI cards and exports always reflect the full filtered set.

### Legacy Replacement Gap

Lists learners who hold a **legacy** Certification or Accreditation but have **not** taken its **replacement** (both configured in **Admin > Training Data** — tick **Mark as Legacy** and pick one or more **Replaced by** certifications/accreditations). Replacements are alternatives: holding any one clears the learner. The expiry-horizon chart and **Already Expired / ≤ 1 / 3 / 6 / 12 months** window filter key on the learner's **legacy** training expiry, so you can prioritise who needs to migrate first. Two toggles tailor the view: **Include legacy with no replacement** (show holders of a retired certification that has no successor) and **Replacement must be active** (when off, a previously-held but now-expired replacement also counts as satisfied). Filter by type / product, group by theatre / region / country, and export to CSV / Excel / PDF. The report is computed on the server and the detail table is **paginated** — page through the results with the controls beneath the table, while the charts, KPI cards and exports always reflect the full filtered set. Also available as a scheduled export.

### Learner Achievement Scorecard

A learner-centric report — **one row per person** instead of per training. For each learner it shows counts of active **Certifications / Accreditations / ILTs / OLX**, a **Total**, the number **expiring soon** within a selectable window (1 / 3 / 6 months), **expired** achievements, **certification gaps** (completed a training without earning the mapped certification), and the **last achievement** date. A **Top Achievers** leaderboard chart highlights the most-certified learners for recognition. The whole roster is included, so learners with no completions surface with all-zero counts for follow-up. Counts are active-only by default; tick **Include expired in counts** to count expired completions too. Filter by theatre / region / country, search by name or email, sort any column, and export to CSV / Excel / PDF. The report is computed on the server and the detail table is **paginated** — page through learners with the controls beneath it, while the KPI cards, leaderboard and exports always reflect the full filtered set. Each name links through to the learner's detail page.

### Theatre / Region / Country Comparison

Compares geographies side by side. A single toggle switches the whole report between **Theatre**, **Region**, and **Country**. The matrix table lists, per geography: **headcount** (student population), counts of **Certifications / Accreditations / ILTs / OLX**, **total** trainings, **trainings per student**, and active trainings **expiring** in the next 3 and 6 months — every column sortable, with a totals row. The chart panel compares geographies by training type, function, or product (grouped bars) or plots completions **over time** (one line per geography, top 8 by volume). A time-range preset (3 / 6 / 12 months, all time, or a custom date range) plus Function / Product / Type filters narrow both the table and the chart. Counts respect the time range; the expiring columns always look forward from today. The comparison matrix and chart are computed on the server so the page stays fast on large datasets — the same numbers as before, just fetched pre-aggregated.

### Country Coverage by Function

Lists **every country in a theatre** — taken from Region Data, so a country with no students or nobody certified still appears with zeros — and shows, per country: the **headcount**, how many **certifications/accreditations are held** split by function (**Sales / Pre-Sales / Deployments**) with a total, how many **distinct people hold** at least one (per function and across any function), and the **coverage %** (people holding ÷ headcount). Pick a theatre with the cascading scope filter (region or country narrow it further); under **All theatres** the countries are grouped by theatre with a subtotal row each, plus a grand total. A **Counting** selector switches between certifications and accreditations together, certifications only, or accreditations only. Only active (unexpired) completions count by default; tick **Include expired (inactive)** to count expired ones too. A stacked bar chart shows the top 20 countries by function and a donut shows the overall function split. Every column is sortable, the view is kept in the page address, and the table exports to CSV / Excel / PDF with subtotals included.

**Every figure is clickable** (on a country row, a theatre subtotal or the grand total) and opens a list of what is behind it: **Headcount** lists the students, a **People holding** figure lists each holder once with what they hold, and a **Held** figure lists each certification/accreditation with its completion and expiry dates. The list is built with the same filters and counting rules as the report, so its length always matches the figure. Names link to the student record, the back link returns to the report as you left it, and each list is sortable, paged and exportable to CSV / Excel / PDF.

### Training Catalogue Health

Per-training metrics: total completions, last-12-month completions, active students, expiring within 90 days, and uptake %. Highlights catalogue items with **zero completions** and **stale** trainings (no completions in 12 months). Top-10 leaderboards for active students and 90-day expiry pressure.

### Program Compliance Trend

Monthly snapshots — **12 months of history plus a 12-month forecast** — for the partner programs configured in **Admin > Program Data**. For each month-end, the same OR-logic union of primary + alternative trainings used by the live program dashboards is applied, counting only trainings that were completed by that month and still valid (so each point is a true snapshot of that moment, and historical lines reflect how compliance actually built up). The forecast (drawn as dashed lines after the "Forecast →" marker) assumes **no new completions** and shows compliance decaying as today's active certifications reach their expiry — an "if nothing changes" view of upcoming renewal gaps, summarised by the **Forecast 12-mo Δ** KPI. Use the **Theatre / Region / Country** filters to narrow the scope (shown in the "Showing" caption); the report is also scoped to the company selected in the header. The trend does not distinguish requirement levels — every requirement of a program is counted as distinct holders pooled across the chosen geography — so a Region or Country Set requirement counted *in each country* appears pooled here; use the program dashboard for the per-country view. **Programs with Target countries requirements are not shown**: their By Theatre view is judged over a theatre and each partner's own target countries at once, which a single pooled trend cannot reproduce, so they are left out of the chart and the program list (a note names any left out and points to their By Theatre view) rather than shown with misleading figures.

### Renewal Forecast

Projects how many of the trainings expiring in the next 12 months will be renewed vs lapsed, based on historical renewal behaviour. A renewal counts when a learner later re-completes the same training (at least 30 days after the previous completion, so duplicate rows aren't double-counted); an expired record with no later re-completion counts as a lapse. Renewal rate is computed per training (≥5 historical expiries), falling back to per product, then global. Includes a stacked bar by month (renewed vs lapsed) and an at-risk leaderboard of trainings ranked by projected lapses. **Theatre / Region / Country** filters scope the whole report — metric boxes, chart, and table update together.

---

## Admin

Navigate to **Admin** in the sidebar to access administrative functions. The Admin page provides links to sub-pages and a Danger Zone for data management.

### Region Data

Manage the mapping between countries, regions, and theatres. This page is the source of truth for a country's theatre — it drives the country dropdown on the student add/edit forms and validates theatres during student imports.

**Features:**

- **View** — Table of all countries with their assigned region and theatre. Countries with no theatre are flagged so you can fix them.
- **Search / Filter** — Filter by country, region, or theatre. The Theatre column has a "(missing)" filter to surface rows that still need a theatre assigned.
- **Region** — Optional. Leaving it blank means the country has no region defined, and that is a real answer rather than an oversight: it is what a student import writes for a country it has never seen. A blank region shows as an **empty cell** wherever it appears — the Region Data table, a student's record, every report's Region column and every export — and it is not offered as a choice in the Region filters, so it cannot be mistaken for a region called "Unknown".
- **Add** — Add a new country with its region (optional) and theatre (optional). A country without a theatre cannot be selected for new students — set the theatre before assigning students.
- **Edit** — Click **Edit** on any row to modify the country, region, or theatre inline, then **Save** or **Cancel**. Renaming a country carries its students and its [Country Set](#country-sets) memberships along to the new name.
- **Delete** — Remove a country/region mapping, after a confirmation. Deleting a country also removes it from every Country Set it belongs to. A country that still has students assigned cannot be deleted, and the page says so.
- **ISO Code** — Each country can carry its two-letter **ISO 3166-1** country code (`GB`, `US`, `DE`). It is optional: a country with no code shows as *(unmapped)*, and the page keeps a running count of how many are still unset. The code is what lets the app line your country names up with a map, or with any other system that identifies countries by code, so it is worth setting even before anything visibly uses it. Two things are worth knowing. The code does **not** have to be unique — if your geography lists England and Scotland separately, both are `GB`, and anything using the code adds those rows together. And leaving it blank is a real answer rather than an oversight: a geography that is not a single country genuinely has no code.
- **Suggest ISO codes** — Looks at every country that has no code yet and tries to match it by name against the official ISO list. It shows you what it found, **including the name it matched against**, and applies nothing until you tick the rows you agree with. Anything it cannot match confidently is listed as *no suggestion* rather than guessed at. Treat the matches as proposals to check — a wrong code is worse than a blank one, because a blank one is visibly blank.
- **Import** — Upload a CSV or Excel file with `Country`, `Region`, and (optionally) `Theatre` and `ISO Code` columns. The system auto-maps columns and shows a preview before importing. As with Theatre, **a column you do not map is not written at all**, so importing a file without an ISO Code column leaves every existing code exactly as it was. A blank `Region` cell is accepted and clears that country's region, so a file exported from this page can always be re-imported.
- **Export** — Download all region data (including theatre and ISO code) as CSV, Excel, or PDF.

#### Import size limits

Every import endpoint accepts a JSON body of up to **32 MB** (override with `IMPORT_MAX_BODY_MB` in `.env`), on top of the existing per-import row limits. A file over the limit is rejected with a clear message rather than being read into memory, and a malformed or wrongly-typed request now returns a proper error instead of a generic server failure. If you hit the limit, split the file and import it in parts.

#### Student import behaviour

When importing student data (the **Admin → Student Data** page), each row's theatre is reconciled against Region Data:

- If the country exists in Region Data with a theatre, that theatre is the source of truth — any disagreement on the import row is overridden and surfaced as a warning in the **Issues** list.
- If the country exists in Region Data but has no theatre, the imported theatre is used as-is and a warning asks for the missing theatre to be set.
- If the country is brand new, Region Data auto-creates an entry with **no region** and the imported theatre, and a warning asks a SuperAdmin to verify it.

### Training Data

Manage the definitions of all training programs in the system.

**Columns:**

| Column | Description |
|--------|-------------|
| **Training Title** | Short identifier used internally and during import matching |
| **Full Title** | Display name shown to users |
| **Type** | Certification, Accreditation, Instructor-Led Training, OLX, or OLX Sub-Item |
| **Product** | One of the configured product types (managed in Admin > Product Types) |
| **Function** | Sales, Pre-Sales, or Deployments |
| **Link** | Optional URL to training resources |
| **Certification** | The Certification(s) an ILT/OLX **leads to** (recommended prep — see below) |
| **Legacy** | Marks a Certification/Accreditation as retired/superseded (see below) |
| **Replacement** | The Certification/Accreditation(s) that replace a legacy training |

**Features:**

The list shows **one row per Full Title** — the first-class "record". Because several Training Titles can map to the same Full Title, the page groups them so you manage the training as a single thing. A Full Title containing an **OLX** parent shows an expand arrow and a sub-item count; expand it to see the parent's **OLX Sub-Items** nested underneath — one row per Full Title, the same as the main list, with a count of how many Training Titles each one covers.

While you are browsing, those sub-items are not listed as separate top-level rows. As soon as you **search**, or set the **Type** filter to **OLX Sub-Item**, matching sub-items appear as rows of their own — each with a **Sub-item of** line naming its parent OLX — so you can open and edit one directly, without first detaching it from its parent.

- **Add Training** — Click **Add Training** to open a modal form for creating a new training entry.
- **Edit (open the Full Title)** — Click **Edit** on any row (or click the row) to open the **Full Title detail page**, which lists every Training Title mapped to that Full Title and offers group-wide bulk actions (see below).
- **Search / Filter** — Search by training title or full title; filter by Type, Product, or Function. A **Show ignored only** toggle narrows the list to entries marked as not needed. Searching, or filtering Type to **OLX Sub-Item**, also surfaces matching **OLX Sub-Items** as top-level rows. A **Show legacy only** toggle scopes the list to retired Certifications/Accreditations. Your search, filters, legacy toggle, and sort are **remembered when you open a training and click Back** (they are mirrored to the page URL, so the filtered view is also bookmarkable).
- **Import** — Upload a CSV or Excel file. Columns can be mapped to all fields including Certification. The system supports common aliases for type values (e.g. `ILT`, `cert`, `pre-sales`).
- **Export** — Download all training data as CSV or Excel (one row per Training Title, so it round-trips with import).
- **Moving the catalogue between systems** — An entry still in the **"needs attention"** list is exported with its **Type**, **Product** and **Function** left blank, because it has not been classified yet. On import, a row whose Type (or Parent Training Title), Product and Function cells are all filled in **completes** a matching entry that is still awaiting review, so it leaves the "needs attention" list. A blank cell means "not set": it never overwrites a value the receiving system already has, and a brand-new entry arriving with a blank cell is placed in "needs attention" rather than being given a guessed classification. The *Default Values for Unmapped Fields* apply only to columns the file does not have at all, and never mark an entry as reviewed. The import results say how many entries the file took out of "needs attention" (they are counted within **Updated**).

#### Full Title Detail Page

Opening a Full Title takes you to a dedicated page for that training. It is laid out around one idea: several Training Titles usually mean *one* training — they are the different names it has been imported under — so the training's properties are set once, not once per name.

- **Full Title actions** — Rename the Full Title (applies to every Training Title under it), or **Merge** it into another one. Renaming onto a name that already exists is refused, because that used to combine the two silently with no way back; merging is the deliberate version, and it tells you what it will do — including which fields the two sides disagree on, since after a merge one value wins.
- **One card per training** — Product, Function, Link, **Leads to Certification(s)** and **OLX sub-items** are set here, once, and applied to every Training Title. If the Full Title covers more than one type — a Certification and the Instructor-Led Training that prepares for it, say — you get one card each, because those are counted as two separate trainings. Where the underlying Training Titles currently disagree on a field, the card says so before you save over them.
- **Legacy** — Cascades the legacy flag to **all** Certification/Accreditation Training Titles under the Full Title in one click (other types are unaffected). Pick the replacement as a **Full Title** (not individual titles) and it is expanded to the underlying replacements automatically.
- **Training titles** — The list of names this training has been imported under. Each can be **renamed**, **moved** to a different Full Title, deleted, or re-typed (which moves it to that type's card). Moving one does not touch any completion records; what changes is which training they are counted under, so the page tells you how many program and offering requirements point at these names first.
- **Add Training Title** — Add another Training Title under this Full Title.
- **Reporting and removal** — Ignore the Full Title (leaving it out of reporting while keeping its completions), or delete it outright. Deleting a single Training Title asks for confirmation too, since it removes that name's completion records with it.

#### Newly-discovered trainings (import)

When a student import references a training title that doesn't exist yet, it is auto-created and highlighted in an amber **"needs attention"** section at the top of the page. The import only knows the training's name, so its **Type**, **Product** and **Function** show as *Not set* until you choose them — nothing is guessed on your behalf.

You can also **Ignore** an entry that simply isn't needed, from the "needs attention" list or from the Full Title page (where **Restore** brings it back). An ignored entry is left out of the dashboard, every report, scheduled exports and the public API, is no longer offered when configuring program and offering requirements, and is marked with a grey **Ignored** badge. Its completions are kept, so a learner's own record still shows the training, and nothing is deleted.

Until an entry is classified it is **left out of all reporting** — the dashboard, every report, scheduled exports and the public API. Its completions are real, but filing them under a Type, Product and Function nobody chose would inflate certification counts and skew the by-product and by-function breakdowns, so they are held back rather than counted wrongly. The entry appears everywhere as soon as you complete it, and SuperAdmins see a notice on the dashboard while any are outstanding.

The **Excluded** column shows how many learners have completed the training and are being held out of reporting until it is reviewed — what leaving the entry alone is costing.

Click **Edit** on a row to complete it. You can either **attach it to an existing Full Title** via the dropdown (it inherits that group's Type/Product/Function, still editable) or **create a new Full Title** and pick the three values yourself. **Save & Complete** stores them and moves the entry into the main list. All three are required — saving with any of them left on *Select…* reports what is missing and changes nothing, so an unreviewed entry can never slip into the catalogue.

#### Certification Mapping

The **Certification** mapping is available for trainings of type **Instructor-Led Training** and **OLX** (parent). It records which Certification(s) the training **leads to** — i.e. the ILT/OLX is the recommended preparation before sitting the exam that earns the certification; it does **not** itself grant the certification. OLX Sub-Items cannot carry certifications.

Where an ILT/OLX leads to a certification is surfaced without entering edit mode: in the list, a **"→ Leads to: …"** subline appears under the Full Title (naming the certification(s)).

It is also **edited once per Full Title**, not once per Training Title. Several Training Titles routinely map to one Full Title — they are the different spellings the same training arrived under in an import — so setting "leads to" per Training Title meant repeating the same choice for every spelling, and missing one silently dropped those learners out of the Trained But Not Certified report. The **Leads to Certification(s)** section on the Full Title detail page applies the choice to every mapped Training Title in one save. You pick the target certification by its **Full Title** too, so you never have to work out which internal Training Title to point at, and the search box makes a long catalogue usable. If a Full Title covers more than one type — a Certification and the Instructor-Led Training that prepares for it, say — you get one control per type, because the system counts those as two separate trainings.

- When editing or adding an ILT, a checkbox list of all available Certifications is shown.
- Select one or more Certifications to create the mapping.
- This mapping is used by the **Trained but not Certified** report to identify students who completed the ILT but haven't obtained the associated Certification(s).
- Changing the training type away from ILT automatically clears the certification mapping.
- During import, multiple certifications can be specified as comma-separated values in a single cell.

#### Legacy Certifications & Replacements

A **Certification** or **Accreditation** can be flagged as **Legacy** when it has been retired or superseded.

- On the **Full Title detail page**, tick **Mark this Full Title as Legacy** to retire every Certification/Accreditation under it at once. (Adding or editing a single Certification/Accreditation also exposes the same **Mark as Legacy** control.)
- Once legacy, a **Replaced by** picker of all other **Full Titles** that contain a Certification/Accreditation appears — select one or more. Multiple replacements are treated as **alternatives**: holding any one of them counts as having migrated (the same model as an ILT mapping to several certifications). Leave it empty for a certification that was retired with no successor.
- A **Legacy** badge is shown on the training in the catalogue, on each learner's training list (with the replacement name), and on the training detail page. On **Admin > Training Data** the grouped row's badge is followed by an inline subtitle (`→ Replaced by: <names>` or `→ No replacement defined`) so you can audit replacements at a glance, and a **Show legacy only** toggle in the search bar scopes the list to retired Certifications/Accreditations.
- Changing the type away from Certification/Accreditation automatically clears the legacy flag and replacements.
- During import, set a **Legacy** column to `Yes` and list replacement training titles (comma-separated) in a **Replacement** column. A replacement may be defined anywhere in the same file, including further down; one that names no Certification or Accreditation is reported in the import results and not saved.
- The **Legacy Replacement Gap** report uses this to find learners still holding a legacy certification who haven't taken the replacement.

### Product Types

Navigate to **Admin > Product Types** to manage the list of product types used to categorise training data (shown on the dashboard's *By Product Type* chart and the *By Product Type* report).

- **Add / Rename** — Names must be unique (case-insensitive).
- **Colour** — Each product type can be given an optional brand colour (hex). Charts and reports that represent products will use that colour: the *By Product Type* and dashboard charts colour each product's X-axis label, while the *Comparison "By Product"* chart colours each product's series. Product types without a colour render in a neutral grey so it's obvious which still need configuring.
- **Delete** — Only possible when no training data references the product type. The **Trainings** column shows the current usage count; reassign those trainings first.
- **Import** — Upload a CSV or Excel file with a `Name` column (required) and an optional `Color` column (`#RRGGBB`) to bulk-create or recolour product types. The wizard auto-maps the columns and shows a preview; names that already exist (case-insensitive) are skipped, but a new colour on an existing row is applied as an update. Invalid colour values are logged and the row is imported without a colour.
- **Export** — Download the current list (including colour) as CSV, Excel, or PDF.
- During a training-data import, product-type cells are matched case-insensitively against this list. Unknown values are reported as per-row errors rather than being silently changed.

### Specialisations

Navigate to **Admin > Specialisations** to manage the list of specialisations used by partner programs. Specialisations are the building blocks of a program's compliance requirements, and tiered programs unlock tiers based on how many specialisations a partner has achieved.

- **Add / Rename** — Names must be unique. Renaming a specialisation updates it everywhere it is referenced. Specialisations can also still be created inline via the **+** next to the Specialisation dropdown when adding or editing a program requirement — both routes feed the same list.
- **Search & Filter** — Search by name, filter by **All / In use / Unused**, and click a column header to sort by name or usage count.
- **Delete** — Only possible when no program requirement references the specialisation. The **Used by programs** column shows the current usage count; remove or reassign those requirements first.
- **Import** — Upload a CSV or Excel file with a single `Name` column to bulk-create specialisations. The wizard auto-maps the column and shows a preview; names that already exist are skipped.
- **Export** — Download the current list as CSV, Excel, or PDF.

### Country Sets

Navigate to **Admin > Country Sets** to manage **custom groups of countries** that partner programs can report against — like a region, but chosen freely, and a country may belong to any number of a company's sets.

**Each Country Set belongs to one company.** Another company can have a set with the same name holding different countries, or no sets at all. A company's Admins manage that company's sets, and SuperAdmins manage every company's. The list follows the company switcher in the page header; under **All companies** a **Company** column shows which company owns each set. Sets created before Country Sets became per-company were copied into **every** company on upgrade, so no company lost a set it could report against; each company can now change or delete its own copy without affecting the others. Deleting a company deletes its Country Sets.

- **Add / Edit** — the **company** the set belongs to (required; the company selected in the header is picked for you, and the header switches to it after saving so the new set is visible), a name unique within that company, an optional description, and the member countries. A set cannot be moved to another company: when editing, its company is shown read-only. The country picker lists every country in Region Data, with search, a **Selected only** toggle, **Clear**, and **Select all in region** / **Select all in theatre** helpers for adding a whole group at once (countries with no region yet are listed under **(no region)**). Only countries that exist in Region Data can be added, and a newly added country shows up in the picker without a page reload.
- **Search & Sort** — search matches a set's name, company, description or any of its countries; click a column header to sort by name, company, description or country count. Both are kept in the page address.
- **Delete** — removes the set and its memberships, after a confirmation.
- **Import** — upload a CSV or Excel file with the same columns as the export (**Company**, **Name**, **Description**, **Countries** — countries separated by semicolons or commas, or one per row; a country whose name contains a comma, such as "Korea, Republic of", is still recognised). Download the template from the import dialog, or export, edit and re-import. Each set named in the file ends up with **exactly the countries the file lists for it** (they replace the set's current countries); sets the file does not name are left alone. The **Company** column is matched by name against the companies you have access to; rows with a blank Company use the company chosen in the dialog. A blank Description leaves the existing one unchanged. A set with no countries listed is an error — put `none` in its Countries cell to empty a set on purpose. If two companies' names differ only in capitals, the Company cell must use the exact name. **Preview** first — it shows which sets will be created, updated or left unchanged, and any errors, without writing anything. A set with any invalid row (a country that is not in Region Data, a company that is unknown or you cannot access) is skipped as a whole rather than imported with some of its countries missing.
- **Export** — download the list (company, name, description, countries — separated by semicolons) as CSV, Excel, or PDF. The **Import Country Sets** and **Export Country Sets** buttons sit in the toolbar next to **Add Country Set**.

A program's **Country Set** requirements are generic — they apply to whichever set is being viewed — so there is nothing to link a set to a program; the page notes how many programs have Country Set requirements. The requirements are shared by every company — what differs is which countries each company's set holds. Because a set name only has a meaning inside one company, the program dashboards and Compliance Planning report **By Country Set** for one company at a time, using that company's own sets, and a company with no sets is not offered that view. A set with no countries is allowed but is not offered in the dashboards' set picker. Deleting a country in Region Data removes it from every set; renaming one keeps its memberships.

A company's Country Sets are also how it names, per program, the set its **By Country Set** view opens on and the **target countries** its **By Theatre** view counts — see [Partner Specific Program Settings](#partner-specific-program-settings) and [Target countries and minimum countries](#target-countries-and-minimum-countries).

### Partner Specific Program Settings

Navigate to **Admin > Partner Specific Program Settings** to set each partner's own terms for a program ([Target countries and minimum countries](#target-countries-and-minimum-countries)). Any program can have partner rows. One row per company and program holds two pairs of settings, one per view:

- **By Country Set view** — **Minimum countries**: how many countries the partner's Country Set must hold before **any** tier is reached in the By Country Set view; and **Country Set**: which of the company's own [Country Sets](#country-sets) that view opens on.
- **By Theatre view** — **Minimum target countries**: how many of the partner's target countries must lie inside the viewed theatre before any tier is reached in the By Theatre view; and **Target Country Set**: the company's set that lists its target countries. These apply only to programs with **Target countries** requirements.

A blank minimum uses the program's default for that view (set in Program Data); with neither there is no minimum. Each view has an **Effective minimum** column showing the number that applies and whose rule it is — *N (partner)*, *N (program default)* or *No minimum*. On a program **without tiers** a minimum is only flagged — it changes no figure.

Partner settings are **company data**, managed like Country Sets: a company's Admins manage that company's rows and SuperAdmins every company's, and the list follows the header company switcher. The program itself and its default minimums stay SuperAdmin-only in Program Data. A row's company and program are fixed once created; the set lists offer only that company's sets. Deleting a Country Set keeps the partner's minimums and clears that set; deleting the program or the company removes the row. The search (program, company, either set) and the column sort are kept in the page address.

**Import / Export** — the export's columns are **Program**, **Company**, **Country Set Minimum**, **Country Set**, **Target Minimum**, **Target Country Set**, **Effective Country Set Minimum** and **Effective Target Minimum**; the first six import back (the two Effective columns are read-only and ignored). Each row sets one company's terms for one program, rows not named in the file are untouched, the Company cell is matched among the companies you can access (a blank one uses the company picked in the dialog), a blank cell keeps the current value and `none` clears it. A file exported before the By Country Set terms existed still imports: its **Minimum Target Countries** column is read as Target Minimum and its **Target Country Set** keeps its meaning (a bare **Country Set** column now means the By Country Set view's set). **Preview** shows what would be created, updated or left unchanged before anything is written.

### User Management

Navigate to **Admin > Users** to manage user accounts.

**Features:**

- **Add User** — Create a new account with username, display name, password, and role (Admin or User).
- **Edit User** — Change display name or role. Cannot demote the last admin.
- **Reset Password** — Set a new password for any user. This also **signs that user out of every session they have open**, so resetting the password of a compromised account evicts whoever is using it. Requires you to re-enter your own password (and MFA code, if you have MFA enabled).
- **Disable MFA** — Turn off multi-factor authentication for a user.
- **Disable / Enable Account** — Suspend an account without deleting it (the power icon in the Actions column). A disabled user cannot sign in, and any session they already have open is signed out on their very next request. Their role, company access, MFA setup and login history are all preserved, so enabling the account restores it exactly as it was. An optional reason can be recorded and is shown to other admins in the tooltip on the grey **Disabled** badge. You cannot disable your own account or the last SuperAdmin. A disabled account also cannot set up or confirm two-factor authentication, so suspension closes every route into the account rather than sign-in alone.
- **Delete User** — Remove a user account. Cannot delete yourself or the last admin. Like disabling, deleting an account ends any session that user already has open — their next request is refused and they are signed out. To simply stop someone signing in, disable the account instead — deletion is permanent and discards their history.

A disabled account is refused at login with the same generic "Invalid username or password" message as a wrong password, so a disabled username can't be distinguished from a nonexistent one. The attempt is still recorded in the **Failed login attempts** panel with the reason *Account disabled*.

### System Settings (SuperAdmin only)

**Admin → System Settings** controls instance-wide defaults that apply to every user who hasn't set a personal override.

- **Default Date Format** — `DD/MM/YYYY` or `MM/DD/YYYY`. Used for:
  - Parsing dates during CSV / Excel imports (the import flow detects format mismatches and prompts before committing — see **Student Data → Date Format Detection**).
  - Displaying dates throughout the app for users who haven't picked a personal preference.
- **Session Timeout** — How long a signed-in user can be **inactive** before being automatically signed out (default **30 minutes**, adjustable 5–1440 minutes). A warning dialog with a countdown appears shortly before the timeout so an active user can choose **Stay signed in**. Ongoing activity keeps the session alive; a change takes effect the next time a user signs in. A fixed **absolute cap** (8 hours, overridable with the `SESSION_ABSOLUTE_HOURS` environment variable) also applies — a session is ended once it reaches the cap regardless of activity. Separately from any timeout, a session is ended immediately when the account is disabled or deleted, or when its password is changed from somewhere else (see **Changing your password**).
- **Import Aliases** — The per-field header alias list used by the student import's column auto-mapper.
- **Branding** — White-labelling; see below.

Individual users override their display preference on the **My Account** page (Sidebar → username avatar → Display Date Format). The stored data is format-neutral; the format only affects parsing on input and rendering on output, so changing it is non-destructive and reversible.

#### Branding (white-labelling)

**Admin → System Settings → Branding** replaces the stock product identity with your own. Every setting is stored in the database and applied at runtime — there is no rebuild, no config file to edit, and no service restart.

| Setting | Where it appears |
|---------|------------------|
| **Application name** | Sidebar heading, browser tab title, login and first-run setup pages, the About page, and the entry users see in their authenticator app when enrolling in MFA. Max 60 characters. |
| **Show the name in the browser tab** | On by default. Turn it off to leave the tab untitled, so the browser shows the address instead of a name — for deployments that want no product name visible anywhere, rather than a different one. |
| **Brand colour** | Every accent in the app — buttons, links, focus rings, active tabs, the selected nav item — in both light and dark mode. Clear it to return to the default blue. |
| **Logo** | Login, first-run setup and MFA-enrolment pages. PNG, JPEG, WebP or ICO, up to 512 KB. Falls back to a built-in shield icon when unset. |
| **Favicon** | The browser tab icon. PNG or ICO, up to 128 KB; square and at least 32×32 works best. |
| **Login page switches** | Hide the logo and/or the name on the login page independently — useful when the logo already contains the name, or for a plain sign-in form. The sidebar always shows the name. |

Notes:

- Charts and PDF exports keep their own colour palette and are **not** re-tinted.
- Picking a light brand colour raises a contrast warning, because buttons render white text on it.
- **SVG uploads are refused.** An SVG is an executable document and would run scripts if opened directly, so only raster formats are accepted. Uploads are identified by inspecting the file's actual content, not the type the browser claims.
- Branding is carried in configuration backups, and a full **Wipe** (Data Clean-Up → Danger Zone) resets it to the defaults.
- **Reset to defaults** clears the name, colour, logo and favicon in one step without touching any data.
- On browsers older than roughly 2023 (before `color-mix()` support) the app falls back to its default blue palette; everything else still works.

### Backup & Restore

Navigate to **Admin > Backup** to create or restore full system backups.

#### Create Backup

Click **Download Backup** to generate and download a `.zip` file containing all system data. The backup includes:

| File | Contents |
|------|----------|
| `product_types.json` | Product type catalogue (names and colours) |
| `region_data.json` | All country/region mappings |
| `training_data.json` | All training program definitions |
| `olx_sub_item_relations.json` | OLX parent/sub-item membership |
| `students.json` | All student records |
| `training_taken.json` | All training completion records |
| `companies.json` | Companies (tenants) |
| `user_companies.json` | Which companies each user may access |
| `country_sets.json`, `country_set_members.json` | Each company's Country Sets (with the owning company) and the countries in each |
| `program_company_settings.json` | Each partner's settings for a program — its By Country Set minimum and set, and its By Theatre minimum and target set — recorded by program, company and set name |
| `users.json` | User accounts. Password hashes and MFA secrets are included **only** when "Include user credentials" is ticked — see below |
| `import_metadata.json` | Import timestamps |
| `import_aliases.json` | Import column aliases |
| `programs.json`, `program_tiers.json`, `specialisations.json`, `program_data.json`, `program_data_alternatives.json` | Partner program definitions |
| `offerings.json`, `offering_specialisations.json`, `offering_data.json`, `offering_data_alternatives.json` | Offering definitions |
| `backup_metadata.json` | Backup version, kind, creation timestamp, and whether credentials are included |

The downloaded file is named `training-tracker-backup-<timestamp>.zip`. When an `ENCRYPTION_KEY` is configured, the archive is encrypted with **this server's** key and saved as `.zip.enc`. A key-encrypted backup can **only** be restored on the same system (or another system configured with the identical `ENCRYPTION_KEY`).

#### Including user credentials

By default a backup **excludes** password hashes and MFA secrets. That keeps the
archive far less sensitive, but it also means the archive cannot recreate user
accounts: restoring it leaves the accounts already on the system untouched
rather than replacing them.

To carry accounts across — to a rebuilt server, say — tick **Include user
credentials** before downloading. This is only offered for an archive that will
actually be encrypted: the standard download requires `ENCRYPTION_KEY` to be
set, and the portable backup is always passphrase-encrypted. A
credential-bearing archive is equivalent to the password database, so store it
accordingly.

Scheduled automatic backups have the same option in the **Automatic Backups**
panel; it is off by default, so enable it if you intend to recover accounts
from a scheduled backup.

MFA secrets are re-encrypted with the target system's key during a restore, so
a portable backup restored onto a machine with a different `ENCRYPTION_KEY`
still leaves MFA working.

#### Portable Backup (restore on a different system)

To move data to a **different** installation, click **Portable backup…** and choose a passphrase (at least 12 characters). The archive is encrypted with a key derived from that passphrase instead of the server's `ENCRYPTION_KEY`, so it can be restored anywhere by re-entering the same passphrase. The file is named `training-tracker-backup-<timestamp>.portable.zip.enc`.

> **Keep the passphrase safe — there is no way to recover the data if it is lost.**

#### Config Backup (seed a fresh system)

When you stand up a new Training Tracker instance and want to carry over the catalogue, regions, programs, and import aliases — but **not** any learner data — click **Config Backup** (standard, tied to `ENCRYPTION_KEY`) or **Portable config backup…** (passphrase-encrypted, restores anywhere). The file is saved as `training-tracker-config-<timestamp>.zip[.enc]`.

A config backup contains: product types, region data, Country Sets, the full training catalogue, OLX parent/sub-item relationships, programs (incl. tiered-program settings and default minimum countries), program tiers, specialisations, program data + alternatives, partner specific program settings, import aliases, and the system settings singleton (including the date format, session timeout, public-API switch and all branding — name, colour, logo and favicon). It explicitly excludes students, training-taken records, users, companies, scheduled exports, export credentials, and import metadata — the only company information it carries is the company **name** on each Country Set and partner specific program setting, used to match it to a company on restore.

Restoring a config backup wipes and replaces only the included reference tables and **leaves student and training-taken rows untouched**, so it is safe to run on a populated system when you just need to refresh the catalogue. Archive type is auto-detected on upload via a `kind` flag in `backup_metadata.json`; the upload form is shared with the standard restore.

#### Restore from Backup

Click **Upload Backup File** and select a previously created backup file. If it is a **portable** backup, enter the passphrase it was created with in the **Portable backup passphrase** field (leave it blank for a standard backup). Because a restore replaces the whole dataset, you must also **re-enter your own account password** (and a current MFA code if your account uses MFA) to confirm it is really you — a valid session alone is not enough. A confirmation dialog will appear — type `RESTORE` to proceed.

**What happens during restore:**

1. All existing data is deleted (regions, training data, students, training records, import metadata).
2. Data from the backup is inserted in the correct order to satisfy foreign key constraints.
3. All operations run inside a single database transaction — if any step fails, no changes are made.

**User accounts and companies are handled differently from everything else:**

- **User accounts are only replaced when the archive can actually restore them** — that is, when it was created with "Include user credentials". Otherwise the existing accounts are left exactly as they are, and the result banner tells you how many accounts the archive held and that none could be restored. An archive with no credentials can never leave you with an instance nobody can log in to.
- **A credential-bearing archive is only honoured when it is encrypted.** Because user credentials are only ever written into an *encrypted* archive, a plaintext archive that claims to carry them is corrupt or was tampered with, and the restore is refused rather than trusting attacker-supplied account data.
- **Companies are matched by name, never deleted.** A company in the archive that already exists here is reused; one that does not is created. Nothing that references a company (students, offerings, scheduled exports, API-key grants) is disturbed, and student records are re-pointed at the right company by name even if the ids differ between the two systems.
- A restore that *would* leave the system with no enabled SuperAdmin is **refused** before anything is changed.
- Restoring accounts signs you out, because the restored accounts are not the ones your current session was issued for. Sign in again with an account from the archive.
- **Restored accounts never carry an old session marker forward.** Each account tracks a counter that is raised whenever its sessions are deliberately ended (a password change, an admin password reset, a role change), and a sign-in is only accepted while it is level with that counter. A backup stores the counter as it stood when the backup was taken, which is usually *lower* than the account's current one, so restoring it verbatim would have wound the marker backwards. Every restored account is therefore given a counter above everything that existed before the restore — both the live values being replaced and whatever the archive itself held — so a restore cannot hand out a valid lease on an old sign-in, and an account number that is ever reused cannot arrive carrying one.

**Country Sets** are replaced from the archive when it carries them. Each set is recorded with its company and restored to the same company: a full restore follows the companies it restores, and a config restore (which carries no companies) matches the company **by name**, so create those companies on the target system first. A config restore replaces only the sets of the companies the archive names; every other company keeps its own, and the result reports how many sets were replaced. A set whose company does not exist on the system being restored is **left out**, and the result says how many — it is never given to a different company, because a set on the wrong partner would quietly give that partner wrong compliance figures. Sets from an archive taken before Country Sets became per-company are copied into every company. An archive taken before Country Sets existed carries none, and restoring it **keeps the Country Sets already on the system** — a member country the restore did not bring back is dropped from its set, and the result says how many. A config restore behaves the same way. A backup containing Region or Country Set program requirements cannot be restored onto an older version of the app that does not know those levels — update that system first.

**Partner specific program settings** ([Partner Specific Program Settings](#partner-specific-program-settings)) follow the same rules, matched to their program, company and both Country Sets **by name** (none of those ids survives a restore). A full restore replaces them all; a config restore replaces only those of the companies the archive names. A setting whose company or program does not exist on the system being restored is left out — never given to another company, since a minimum on the wrong partner would quietly change that partner's tier — and one whose Country Set or target set no longer exists is kept with its minimums but without that set; the result reports each count. An archive taken before partner settings existed keeps the settings already on the system (except for programs the restore removed). A program's default minimums are restored with the program. An archive written by a development build from before this release, when a program could be tied to one theatre, is converted on restore exactly as the database upgrade converts one (see [Target countries and minimum countries](#target-countries-and-minimum-countries)), with a warning saying so.

**Important:** Restoring a backup **replaces all existing data** other than the user accounts described above. Create a backup of the current system first if you need to preserve it. Uploaded archives are capped at 512 MB by default (override with `BACKUP_MAX_RESTORE_MB` in `.env`) so an oversized or malformed upload cannot exhaust server memory; the same ceiling applies to restoring a **saved** backup from the backups folder. Separately, an archive is refused if its contents would *decompress* to more than 1024 MB (override with `BACKUP_MAX_EXPANDED_MB`), which bounds a small file crafted to expand enormously. A genuine backup is stored uncompressed, so real archives are nowhere near either limit.

#### Automatic Backups

Enable automatic backups to save backups to a local directory on a schedule:

- **Backup Location** — Configurable directory path with a folder browser GUI. Click **Browse** to navigate and select or create a folder. The picker is confined to the backups folder — `<app dir>/backups` by default, or whatever `BACKUP_ROOT` is set to in `.env` — and paths outside it are refused.
- **Retention** — Set how many backup copies to keep. When the count is exceeded, the oldest backups are automatically deleted.
- **Include user credentials** — Off by default. Turn it on if you want a scheduled backup to be able to restore user accounts; it requires `ENCRYPTION_KEY` to be set, since scheduled backups are otherwise written unencrypted.
- **Schedule** — Daily or weekly, at a configurable time. The schedule is stored by the app and run by the server's scheduled jobs (`/etc/cron.d/training-tracker`, installed by `deploy/install.sh`); `deploy/auto-backup.sh` wakes every five minutes and takes the backup when one is due, running late the same day if the machine was off at the scheduled time. If those jobs are not installed the page says so, because a schedule saved without them would never run.
- **Run Backup Now** — Immediately saves a backup without waiting for the schedule.

#### Saved Backups

Lists all backup zip files in the configured directory. You can:

- **Restore** — Click Restore on any saved backup to restore from it (type `RESTORE` to confirm).
- **Delete** — Remove individual backup files.

### Updates

Navigate to **Admin > Updates** to check for and apply application updates.

#### Check for Updates

Click **Check for Updates** to query GitHub for the latest release. If an update is available, the new version number, release name, date, and release notes are displayed.

#### Apply Update

Click **Update Now** to start the update. A progress bar shows the current step:

1. Checks for update availability
2. Pulls latest code from GitHub
3. Installs new/updated dependencies
4. Runs database migrations
5. Rebuilds the application
6. Restarts the service

On completion, a success message is shown with the new version. The progress panel pins to the top of the page while the update is running so it stays visible as you scroll, and the page warns you if you try to refresh the tab or click a sidebar link before the update completes (the update itself continues in the background, but leaving the page hides the progress indicator). Do not close the page during the update.

#### Node.js security updates

The application keeps a minimum safe Node.js release for each supported line (22, 24, 26) in `deploy/lib/node-runtime.mjs`, raised whenever Node.js publishes a security release that affects it. Every update — from the Updates page, the automatic schedule, or `deploy/update.sh` — checks the server's Node.js against it before building. If Node.js is below the minimum **and** was installed from the `nodejs` system package (as the installer does), the update runs `apt-get install --only-upgrade nodejs` and the restart at the end of the update puts the new Node.js into service. It never moves to another major line, never runs a general `apt-get upgrade`, and never fails the app update if the upgrade cannot happen — it logs a warning instead. When Node.js is already at or above the minimum, it does nothing at all.

The Updates page shows the running Node.js version, and an amber notice when it is below the minimum (the server log carries the same warning at startup). That notice staying up after an update means the automatic upgrade was not possible — no apt, or a Node.js installed some other way. Upgrade it by hand, as root:

```bash
apt-get update && apt-get install --only-upgrade nodejs
systemctl restart training-tracker
```

#### OS security updates

Training Tracker's updates cover the application and Node.js. **PostgreSQL, OpenSSL, `ca-certificates` and the rest of the operating system get their security fixes from the distribution**, which on Debian/Ubuntu means `unattended-upgrades`. The installer turns it on (see step 9 above). It writes only the standard `/etc/apt/apt.conf.d/20auto-upgrades`, the file `dpkg-reconfigure unattended-upgrades` also manages, and leaves the distribution's choice of which updates to apply (`50unattended-upgrades`) untouched. It never overrides an `APT::Periodic::Enable "0"` (common in container images) and never unmasks an apt timer.

The Updates page shows whether automatic OS security updates are on, read from the apt configuration on disk. When they are off, an amber notice gives the reason and the commands to fix it. **Applying a Training Tracker update never changes this setting**, because it affects the whole server; servers installed before this existed are covered only by that notice. Note that a PostgreSQL security update restarts the database briefly; the app reconnects on its own.

#### Rollback & Error Handling

Before starting an update, the system creates a backup of the current build output and database. If any step fails, the system automatically rolls back:

1. Restores git to the previous commit
2. Restores the previous `.next` build directory
3. Restores the database from the pre-update dump (if migrations ran)
4. Regenerates the Prisma client
5. Restarts the service with the previous version

A detailed timestamped log is available via the **Update Log** section on the Updates page.

#### Update Channels

The system supports three update channels, controlled by the `UPDATE_CHANNEL` variable in your `.env` file. A channel is simply a branch the installer tracks:

- **`stable`** (default) — Only shows full production releases. Recommended for production systems on the `master` branch.
- **`beta`** — Tracks the `beta` branch. It updates only when a test build is deliberately cut, so it does **not** move every time a change lands — this is the channel for a system you use to check a build before it reaches customers. Like `dev` it publishes no releases and compares commits, so its version number stays at the last release until the next promotion.
- **`dev`** — Tracks the `dev` branch continuously, for development and testing systems. It publishes no releases: rather than comparing version numbers it compares the commit your system was built from against the branch, so it reports how many changes are waiting and lists them. A dev system's version number therefore stays put between releases, which is expected — the version moves when a build is cut, not every time a fix lands.

The current channel is displayed as a clickable badge next to the version number on the Updates page. Click it to switch channels — the system will check out the target branch, pull the latest code, rebuild, and restart. When switching from dev back to stable, the system verifies that the latest stable release is at or ahead of your installed version to prevent downgrades.

#### Automatic Updates

Enable automatic updates to have the system check for and apply updates on a schedule. Options:

- **Frequency** — Daily or Weekly
- **Day** — Day of the week (weekly only)
- **Time** — Time of day to check and apply updates

The application restarts during automatic updates.

### Scheduled Report Exports

Navigate to **Admin > Scheduled Report Exports** to automate report delivery on a recurring schedule.

#### Adding a Schedule

Click **Add Schedule** and configure:

| Field | Description |
|-------|-------------|
| **Name** | A descriptive label for this schedule |
| **Report** | Which report to export (Trained but Not Certified, Legacy Replacement Gap, Learner Achievement Scorecard, By Product Type, By Function, Expiring Soon, Currently Expired, Achievement Over Time) |
| **Format** | CSV, Excel (XLSX), or PDF |
| **Destination** | Where to deliver the file |
| **Schedule** | Daily / Weekly / Monthly at a specified time |

#### Destinations

| Destination | Setup Required |
|-------------|----------------|
| **Local Filesystem** | Output path on the server, inside the exports folder; optional retention count |
| **Email** | Recipient address; SMTP credentials in Provider Credentials |
| **Google Drive** *(off by default)* | Folder ID (optional); OAuth credentials connected via the wizard |
| **Box** *(off by default)* | Folder ID (optional); OAuth credentials connected via the wizard |
| **OneDrive** *(off by default)* | Folder path (optional); Azure app + delegated OAuth connected via the wizard |

#### Cloud export destinations (off by default)

Google Drive, Box and OneDrive are **switched off** unless a server administrator enables them. While a provider is off it does not appear anywhere on the Scheduled Exports page or in the credential-expiry banner, and the server refuses to save, connect, test or run anything for it — hiding it on the page is not the only thing stopping it.

Enable the ones your organisation has approved in `.env`, then restart the app (no rebuild needed):

```bash
CLOUD_EXPORT_PROVIDERS="onedrive"                 # just OneDrive
CLOUD_EXPORT_PROVIDERS="google-drive,box,onedrive" # all three (or "all")
CLOUD_EXPORT_PROVIDERS=""                         # none (or "none")
```

A name the server does not recognise is ignored and reported in the startup log.

**Upgrading an install that already uses one?** While `CLOUD_EXPORT_PROVIDERS` is not in `.env` at all, any cloud provider that already has a saved credential or a schedule stays enabled, so nothing that works today stops working, and the page says why it is still shown. Every other cloud provider is off. Once you add the setting, it alone decides.

Turning a provider off deletes nothing. Its saved credential and any schedules that use it are kept. Those schedules stay listed, marked *Not enabled on this server*, and report an error instead of running, and you can still edit, pause, delete or move them to another destination. Turning the provider back on restores everything as it was.

Exports written to the local filesystem must land inside the server's exports
folder — `<app dir>/exports` by default, or whatever `EXPORT_ROOT` is set to in
`.env`. Enter a name such as `monthly` for a sub-folder, or leave the path blank
to use the folder itself. A schedule pointing outside it is refused when you save
it, and reports an error rather than running if it was configured before this
restriction existed.

#### Provider Credentials

> **⚠ Cloud providers (Google Drive, Box and OneDrive — [off by default](#cloud-export-destinations-off-by-default)) require a business account and will not work with consumer accounts. You will also be required to expose the instance to the internet so that the OAuth process can complete.**

Expand the **Provider Credentials** section to manage authentication for each delivery provider.

- **Email (SMTP)** keeps an inline form (host, port, username, password, from address) plus a **Test Connection** button. Each field is checked when you save — the host must be a hostname or an IP address and the port a number between 1 and 65535 — so a typo is reported straight away instead of surfacing later as a failed delivery.
  - **Certificate checking.** Training Tracker verifies the mail server's TLS certificate. If your server presents a self-signed or otherwise untrusted certificate, tick **Allow self-signed certificate (less secure)** on the SMTP form and save. Leave it off wherever you can: with it on, an intercepted connection is indistinguishable from a genuine one, and the SMTP password is what is at stake.
  - *Upgrading?* Certificate checking used to be off for every SMTP credential. If scheduled mail stops going out after this update and the error reads "Could not connect to the configured host and port", your mail server is presenting a certificate this server does not trust — either install a trusted certificate on the mail server, or tick **Allow self-signed certificate** on the SMTP credential and save.
- **Google Drive**, **Box**, and **OneDrive**, when enabled, each have a **Connect with…** button that launches a guided OAuth wizard. Training Tracker:
  1. Shows the redirect URI you must register in the provider's developer console (with a Copy button).
  2. Walks you through registering an OAuth app in Google Cloud Console / Box Developer Console / Microsoft Entra.
  3. Opens a popup to the provider's consent screen and captures the resulting refresh token automatically.
  4. Runs a Test Connection so you can see who you're connected as.

The redirect URI is `https://<your-host>/api/admin/scheduled-exports/credentials/oauth/<provider>/callback`. If your install is behind a reverse proxy, ensure `X-Forwarded-Proto` and `X-Forwarded-Host` are forwarded to the app.

OneDrive uses the **delegated** OAuth flow: files are uploaded to the signed-in user's own OneDrive (`/me/drive`). For org-wide automation prefer a service account to sign in.

#### Credential Health Monitoring

Cloud refresh tokens have a finite lifetime — Box tokens expire 60 days after issue, OneDrive after about 90. A red/amber banner appears at the top of the **Dashboard** and the **Scheduled Exports** page when any credential has expired or is approaching expiry, with a one-click **Reconnect** link. The banner only shows for admins.

Each provider card also displays a status badge (`Healthy`, `Expires in N days`, `Expired`, `Auth failed`, `Not configured`) with the date of the last successful authentication.

A daily cron script keeps health status fresh:

```bash
# /etc/cron.d/training-tracker-credentials  (runs at 04:30 each day)
30 4 * * * training-tracker /opt/training-tracker/deploy/auto-credential-check.sh /opt/training-tracker
```

The script reads `CRON_SECRET` from `.env` and POSTs an HMAC-signed request to the credentials/check endpoint. Without it, health updates only happen when admins click Test Connection or when scheduled exports run.

> **Fixed in 2.92:** this daily check was being rejected before it reached the application, so credential health was only ever refreshed by the manual **Test Connection** button or by a scheduled export running. No configuration change is needed — it starts working on update.

#### Schedule Actions

Each scheduled export row supports four actions:

- **Run Now** (▶) — Immediately execute the export without waiting for the next scheduled time
- **Enable/Disable** (⏱) — Pause or resume without deleting
- **Edit** (✏) — Modify any setting
- **Delete** (🗑) — Permanently remove the schedule

The **Last Run** column shows the date/time of the last execution and a green ✓ (success) or red ⚠ (error) status. Hover over the error indicator to see the error message.

#### How Scheduling Works

A cron job running every minute on the server calls the execute endpoint, which checks all enabled schedules against the current time and runs any that are due. No configuration beyond saving a schedule is required.

---

### Data Clean-Up

Navigate to **Admin > Data Clean-Up** to scan for and fix data quality issues.

#### Student Data

Click **Scan for Issues** to check all student records for problems in the Full Name field:

| Issue | Description | Fix Applied |
|-------|-------------|-------------|
| **Spaces** | Leading, trailing, or repeated internal whitespace | Trimmed and collapsed |
| **Email as Name** | Full name is an email address | Derived from email local part (e.g. `jane.doe@co.com` → `Jane Doe`) |
| **Question Marks** | Full name contains only question marks and whitespace (e.g. `?`, `? ??`, `??? ??`) | Derived from email local part (e.g. `jane.doe@co.com` → `Jane Doe`) |
| **Duplicate Name** | Full name repeats the same word (e.g. `Jane Jane`) | Duplicates removed. A fuller name is taken from the email only when it names the same person — otherwise the single remaining word is kept (`Jane Jane` → `Jane`) |
| **Numbers** | Digits in the name | Removed |
| **Special Characters** | Non-letter/space/hyphen/apostrophe chars | Removed. Accented and non-Latin letters are left alone, and a typographic apostrophe is converted rather than deleted (`O’Brien` → `O'Brien`) |

Every suggested fix is itself clean — applying one can never leave a name that the next scan flags again. Names derived from an email address have any digits and plus-addressing tags stripped (`jane11.jane@co.com` → `Jane`, not `Jane11 Jane`), and initials are never mistaken for duplicates (`J R R Smith` is left alone). Casing is corrected only when a name is entirely upper- or lower-case, so `McDonald` and `van der Berg` survive a scan intact.

Results are shown with issues highlighted inline. The **Suggested Fix** column is an editable field, so you can override the suggested name before applying it. Where no safe automatic fix exists the field is left blank with a prompt to enter one, and the row can't be selected until you do. By default no rows are selected after a scan — tick the rows you want to fix (or use the issue filter chips to bulk-select), then click **Fix Selected**.

#### Future Completion Dates

Click **Scan for Issues** under **Future Completion Dates** to list every training record whose `Completed Date` is later than today (server time). These are typically data-entry mistakes — a certification, accreditation, or ILT cannot be completed in the future, and a future date also pushes the auto-computed expiry (`completedDate + 2 years`) out by the same amount.

Each row's completed date is shown as an editable date input, highlighted in amber while it is still in the future. Pick the correct date and click **Save** on that row to commit the change. There is no automated fix — every correction is made manually, one row at a time. Saving recomputes the expiry to completed + 2 years and re-evaluates any OLX parent the row may belong to.

#### Catalogue Integrity

Click **Scan for Issues** under **Catalogue Integrity** to check the training catalogue and the OLX completions derived from it. The scan is read-only; nothing changes until you pick one of the actions it offers.

**OLX completions out of step.** An OLX parent counts as completed once a learner holds every sub-item, counted by Full Title — so taking any one spelling of a sub-item is enough. Parent records are materialised by events (an import, or an edit to the learner or the OLX), so a learner who qualified at an earlier point can still be waiting for theirs. The scan lists those, and the reverse: parent records the sub-items no longer support.

**Reconcile OLX completions** applies the rule in both directions at once, so read the second table before using it. Judge by the **Held** column:

| Held | Reading | What reconciling does |
|------|---------|----------------------|
| Some but not all | *Stale grant* — module data is flowing for this learner, so the missing sub-item is genuinely missing | Removes the parent record; a correction |
| None at all | *Check source* — the parent was probably loaded directly with no module detail behind it | Removes the parent record, which may be the only evidence of it. Undoable only by importing the module detail |

**Training titles disagreeing on "leads to".** Where one training arrived under several names, each name stores its own answer to what it leads to. Reports already read every name together, so your numbers are unaffected — this is only about what is stored. **Level them up** writes the combined answer to every name, so none can lose a certification it already had. This is done here rather than by re-saving the training's own page, because that path drops a reference to a training that no longer exists — which is listed separately below for you to decide about, not something a tidy-up should quietly discard — and because it does every affected training at once.

**References to trainings that no longer exist.** A "leads to" or "replaced by" entry pointing at a training since renamed or deleted. It renders as a raw internal name and matches nobody. New ones can no longer be created; clear these by hand — open the training and pick the target again.

#### Wipe All Data

The **Danger Zone** at the bottom of the Data Clean-Up page offers two destructive actions. **Both cannot be undone.**

- **Wipe All Data (Keep Accounts)** — Permanently deletes all students, training records, training data, product types, region data, Country Sets, programs (with their partner settings), companies, and scheduled exports, but **keeps your user accounts** so you stay signed in. Type `WIPE` to confirm.
- **Factory Reset (Wipe Everything)** — Deletes **everything, including all user accounts**, returning the system to its brand-new state. You are taken straight to the first-run setup wizard to create a new admin. Type `RESET` to confirm.

---

### Program Data

Navigate to **Admin > Program Data** to define partner program compliance requirements.

The page shows a **box for each program**. From here you can:

- **New Program** — create a program by name, with an optional **description**. It persists immediately (and shows as a box) even before it has any requirements.
- **Description** — like an offering's, a program can carry a short description (up to 2000 characters). It shows on the program's box here, on its card on the **Programs** page, at the top of its dashboard and at the top of its admin page, where **Edit details** changes or clears it.
- **Rename** (pencil icon on a box) — renames the program and every one of its requirements.
- **Delete** (bin icon on a box) — deletes the program together with all of its requirements.
- **Import / Export** — bulk-import (CSV/Excel drag-and-drop or browse) or export (CSV/Excel/PDF) across all programs at once. Export/import round-trips the **full program structure**: alongside each requirement it carries the program-level **Deployment Handling** (deployment mode) and, for tiered programs, each tier's **Tier Order** and **Tier Specialisations Required** — tiers that have no requirement rows of their own are exported as blank tier-definition rows so they survive a round-trip. Import is **replace, not merge**: for every program named in the file, its existing requirements are deleted and re-created from the file (programs not in the file are untouched), so re-importing an edited export never duplicates rows. The import preview warns you which programs will be replaced and asks you to confirm before it runs. After a successful import the page header shows a **Last imported** date/time.

Click a box to open the program's page, which lists just that program's requirements and lets you **Add / Edit / Delete** them. When you add a requirement from a program's page it is attached to that program automatically — there is no program picker to get wrong. The requirements table can be filtered by **Specialisation**, **Level**, **Type** and **Count Mode** via the column-header dropdowns. New specialisations are added inline from the **+** next to the Specialisation dropdown in the requirement form.

#### Tiered programs

Tick **Tiered program** when creating a program to unlock **tiers** (e.g. Tier A, Tier B, Tier C) that a partner reaches based on how many **specialisations** they have achieved. A specialisation is *achieved* (at a given country/region/country-set/theatre/global scope) once all of its qualifying (Sales/Pre-Sales) certification requirements are met by enough distinct people — and, for a requirement counted *in each country*, only once every country meets it.

On a tiered program's page a **Tiers** section lets you add tiers (name, ladder order, and how many achieved specialisations each requires) and choose how each tier's **Deployment** certification requirements are handled:

- **Flat** — each tier lists its own deployment certification requirements.
- **Per achieved specialisation** — each achieved specialisation's own deployment certification requirements must be met (added as requirements with the **Deployment** purpose). The same set applies to every tier.
- **Per tier, per achieved specialisation** — each tier lists its own deployment certification requirements **for each specialisation**, so they scale up the ladder. When adding a tier's deployment requirement you pick which specialisation it applies to. The tier is reached when **at least `specialisations required`** specialisations each meet all of that tier's criteria — achieved **and** all of that tier's deployment certifications for that specialisation (a specialisation with no deployment certifications for the tier counts on qualification alone). Specialisations that aren't fully met simply don't count toward the total, so they don't block the tier once enough others are met. Example: Tier A needs 1 specialisation and 0 deployment certifications; Tier B needs 2 specialisations each with 3 deployment certifications; Tier C needs 3 specialisations each with 4 — so a partner with two specialisations fully deployed reaches Tier B even if a third specialisation's deployment certifications aren't complete.

Because compliance counts **distinct people**, a requirement such as "2 of Cert A or Cert B" needs two *different* individuals — one person holding both certifications still counts once.

#### Required at every level

A tiered program's page has a **Required at every level** section for requirements that belong to the whole program rather than to one specialisation or tier — e.g. "15 × Cert A across the theatre". **Every tier requires them**, in every deployment mode, whichever specialisations are achieved, so each is written once instead of once per tier. Add them from that section, or choose **Applies to: Required at every level** in the requirement form. They are always qualification requirements and do not count toward any specialisation. They exist only on tiered programs — a non-tiered program refuses them, and a program cannot be made non-tiered while it still has any.

#### Target countries and minimum countries

A program can judge a partner over a whole theatre **and** over the partner's own chosen countries in that theatre — "15 × Cert A across EMEA" plus "4 × Cert A in each target country" — alongside its ordinary By Country, By Country Set and other views, all in one program.

- **Target countries** is a requirement level. Its requirements are counted in the **By Theatre** view, over each partner's **target countries**: the countries in that partner's target [Country Set](#country-sets) that lie **inside the theatre being viewed**. Any theatre can be viewed; nothing ties a program to one. Countries in the set but outside that theatre count toward nothing in that view, and the dashboard names them. *Total* and *In each country* both apply.
- In that same By Theatre view, **Theatre** requirements are still counted across the whole theatre, so the view reads both levels together. A program with no Target countries requirements has exactly the By Theatre view it always had.
- The **By Country Set** view counts Country Set requirements over the set being viewed — by default the partner's own set for that view (see [Partner Specific Program Settings](#partner-specific-program-settings)).
- The program's page has a **Minimum countries** card (also in the New Program dialog) with two optional defaults: **Minimum countries — By Country Set view** (how many countries the partner's Country Set must hold) and **Minimum target countries — By Theatre view** (how many target countries must lie inside the viewed theatre; used only when the program has Target countries requirements). Each is a whole number from 1 to 1000. A partner can override either on [Admin > Partner Specific Program Settings](#partner-specific-program-settings); with no minimum from either, there is none. Below the minimum **no tier is reached** in that view, whatever the counts — specialisations are still judged, since the minimum is about the partner's footprint rather than who holds what. A **Partner settings** link on the program's page opens Partner Specific Program Settings filtered to the program.
- The program's page also has a **Theatres included** card: tick the theatres the program operates in. Nothing ticked means every theatre, which is how every program behaves until you set it. An excluded theatre is left out of everything theatre-based for that program: the **By Theatre** picker, the Global compliant-theatre count and its breakdown, every per-theatre minimum and breakdown, and a Compliance Planning theatre plan, which says the theatre is not one of the program's. Global head counts (a Global requirement naming a training) still count everyone. The dashboard says which theatres it counted. The options are the theatres in Region Data, so a new theatre appears with no other change.

Upgrading converts any program set up under the earlier development-only "anchored program" mode (tied to one theatre): its Country Set requirements become Target countries requirements, its default minimum becomes the By Theatre minimum, and each partner's minimum and set become that partner's By Theatre terms. Its other requirements are kept and now show in their own views. Program Compliance Trend leaves out Target countries requirements (a program's other requirements still show).

Each requirement specifies:

| Field | Description |
|-------|-------------|
| **Specialisation** | The product or solution area for this requirement. Shared across programs; managed via a controlled dropdown — click **+** or **Manage Specialisations** to add new ones. |
| **Level** | Whether the requirement applies at Country, Region, Country Set, Target countries, Theatre, or Global level. Each dashboard view reads only its own level's requirements, except By Theatre, which reads Theatre and Target countries requirements together |
| **Count Mode** | Region, Country Set and Target countries only: **Total across the area** (distinct holders anywhere in the region, set or target countries) or **In each country** (every country must reach the quantity on its own). Always Total at every other level |
| **Type** | Certification, Accreditation, Instructor-Led Training, OLX, or OLX Sub-Item |
| **Training** | The specific training required (filtered by the selected Type). Listed once per name even if backed by multiple catalogue records; a requirement counts anyone holding **any** record under that name |
| **Quantity Required** | For Country/Theatre: number of people needed there. For Region/Country Set/Target countries: people needed across the area (Total) or in every country (In each country). For Global with a training: people needed globally; without one: number of compliant theatres needed. |
| **Name** | Optional, up to 120 characters — a short name for the rule, e.g. *4 per target country — any sales certification*. Where set, the dashboard, the planner and the PDF show it as the row's title, with the training and its alternatives on a smaller line beneath. Display only: it never changes how the row is counted |
| **Minimum per Theatre** | Optional, **Global rows only** — the minimum number of holders per theatre, which adds a per-theatre breakdown to the dashboard. Not offered at other levels |

#### Region and Country Set requirements

**Region** and **Country Set** requirements are written once and apply to *whichever* region or [Country Set](#country-sets) is being viewed — they are not tied to one named region or set. Because both span several countries, each carries a **count mode**: *Total* pools distinct holders across the area; *In each country* requires every country in it to reach the quantity, and is never met by an area with no countries. The two combine: a specialisation needing **4 × Cert A in each country** plus **2 × Cert B in total** is achieved only when both hold, and only then counts toward a tier.

> **Behaviour change — By Region.** The dashboard's **By Region** view used to be built from the **Country** requirements, pooled across the region's countries with the per-country quantity unchanged. It now reads **Region** requirements only, and is offered only when the program has some. A program with only Country requirements therefore no longer offers By Region; to keep a region view, add Region requirements (count mode *Total*) that mirror the Country ones. The same applies to Compliance Planning and to `level=region` on the public API.

**Import / export columns:** Program Name, Specialisation, Tier, Purpose, Level, **Count Mode**, Training Type, Training, Quantity Required, Min per Theatre, Alternatives, Deployment Handling, Tier Order, Tier Specialisations Required, **Country Set Minimum Countries**, **Target Minimum Countries**, **Requirement Name**, **Included Theatres**, **Program Description**. **Program Description** is the program's description; it rides on every row, the first value per program wins, and a blank cell leaves the stored description alone (clear it with **Edit details** instead). **Included Theatres** lists the theatres the program operates in, separated by `;` (e.g. `EMEA; NAM`), or `All` for every theatre; like the minimums it rides on every row, the first value per program wins, a blank cell leaves the setting alone, and an unknown theatre is a row error. **Requirement Name** is the optional rule name (up to 120 characters; blank = none). **Level** accepts Country, Region, Country Set, Target Countries, Theatre or Global; **Count Mode** accepts *Total* or *Each country*, and a blank cell means Total (so older files import unchanged). *Each country* on a Country, Theatre or Global row, or an unrecognised value, is a row error. A **Minimum per Theatre** on a non-Global row is dropped with a warning in the preview (the template's *Minimum per Theatre* header and the export's *Min per Theatre* both map). The two minimum columns take a whole number from 1 to 1000; like Deployment Handling they ride on every row, the first value given for a program wins (a different one later is a warning), and a blank cell or missing column leaves the stored setting alone — a minimum is cleared in the editor, not by import. A row with a Level but a blank Specialisation **and** a blank Tier is a **Required at every level** requirement on a tiered program and a row error on any other. A program with default minimums but no requirements or tiers yet exports as a single settings-only row, so its minimums survive the round trip. Files exported before this release still import: a **Default Minimum Countries** column is read as Target Minimum Countries when that cell is blank, and an **Anchor Theatre** value is ignored with a warning while that program's Country Set rows are imported as Target countries rows — the same conversion the upgrade applies.

Each distinct program automatically gets its own compliance dashboard under **Programs**.

---

## Public API

Training Tracker exposes a **read-only public API** so trusted third-party
systems (CRMs, BI tools, partner portals) can pull data programmatically. Access
is controlled by **API keys**, each scoped to one or more companies.

### Turning the API on

**The public API ships switched off.** Until it is enabled, every request to
`/api/public/v1/*` is refused with HTTP **503** regardless of how many valid keys
exist. Go to **Admin > API Keys** (SuperAdmin only) and click **Enable API** in the
banner at the top of the page; the banner turns green once the API is live.

The same banner turns it back off — a single kill switch for the whole API. This
leaves your keys untouched, so re-enabling restores access without re-issuing
anything. Changes take up to 30 seconds to take effect (the setting is cached).

> **Upgrading from a version before 2.66?** The API is disabled by the upgrade, so
> any existing integration stops working until you enable it. Switch it on at
> **Admin > API Keys** to restore access — your keys are unchanged.

### Issuing a key

In **Admin > API Keys** (SuperAdmin only):

1. Click **New API Key**, give it a descriptive name, and select the companies it may read.
2. Optionally set an expiry date (leave blank for a key that never expires).
3. The full key is shown **once**, right after creation — copy and store it securely. Only a hash is kept in the database, so a lost key cannot be recovered (delete it and issue a new one).

Keys can be **disabled** (temporarily), **revoked** (permanently), edited
(rename / change companies / adjust expiry) or deleted. The **Last used** column
helps you spot stale keys, and the **Last IP** column shows the source IP of the
most recent request (from `X-Forwarded-For`) so you can confirm traffic is
coming from where you expect.

### Calling the API

Send the key in an `Authorization: Bearer <key>` header (an `X-API-Key` header is
also accepted) over HTTPS:

```bash
curl -H "Authorization: Bearer tt_live_xxxxxxxx" \
  https://your-host/api/public/v1/students
```

| Endpoint | Returns |
|----------|---------|
| `GET /api/public/v1` | Index — confirms the key works and lists its companies and the available endpoints |
| `GET /api/public/v1/openapi.json` | OpenAPI 3.1 description of every endpoint below, with its parameters and response schemas |
| `GET /api/public/v1/students` | Student roster (name, email, theatre, country, company) |
| `GET /api/public/v1/training-records` | Per-completion training records (latest per learner & training) |
| `GET /api/public/v1/reports/{reportType}` | Report aggregates — `trained-not-certified`, `legacy-gap`, `learner-scorecard`, `by-product`, `by-function`, `expiring-soon`, `currently-expired`, `last-12-months` |
| `GET /api/public/v1/offerings` | Offering definitions (specialisations + supporting trainings) for the key's companies. Add `?country=` or `?region=` for Onshore/Nearshore/Offshore compliance figures; `?name=` for one offering |
| `GET /api/public/v1/country-sets` | Country Set definitions for the key's companies — each set's `companyId`, name, description and member countries (the areas `level=countrySet` reports on). Two companies' same-named sets come back as two rows. `?name=` for one set; empty sets are listed with no countries |
| `GET /api/public/v1/programs` | Partner program list (configured levels, per-theatre-minimum flag, tiered flag, and `hasTargetCountries` for a program with Target countries requirements) |
| `GET /api/public/v1/programs/{programName}` | Per-program compliance. `?level=country\|region\|countrySet\|theatre\|global` with `?country=`/`?region=`/`?countrySet=`/`?theatre=` — each level counts only the requirements authored at it (`region` reads Region requirements, no longer the pooled Country ones); `countrySet` names the company's own set, so a `level=countrySet` request must be narrowed to **one company** (see below); `?horizonMonths=3\|6\|12` for a forward-looking projection. Region, Country Set and Target countries requirements carry a count mode (`aggregation`: `total` or `eachCountry`); an `eachCountry` row adds `pooledAttained`, `countriesMet`/`countriesTotal` and a per-country `countryBreakdown`, and its `attained` is the **lowest** country's count. On the country/region/countrySet/theatre levels each Certification requirement also carries `trainedNotCertified`. `?trainingTitle=&students=true` returns the holder roster (each person with a `holdings` list of every matching training they hold); add `&trainedNotCertified=true` for the people behind the `trainedNotCertified` figure. A tiered program's `tiers` block lists its **Required at every level** requirements once as `gateRequirements`. Target countries and per-view minimums are described below |
| `GET /api/public/v1/programs/planning` | **Compliance planning — aggregates only.** The roadmap, per-requirement gaps and costs, risk impacts and totals. `?options=true` lists the program / tier / specialisation names you need to build a target; `?targets=` takes a URL-encoded JSON array `[{program, mode:"tier"\|"specialisations"\|"all", tier?, specialisations?[]}]`, with `?level=` (including `countrySet`), `?country=`/`?region=`/`?countrySet=`/`?theatre=`, `?renewalWindowMonths=0\|1\|3\|6\|12` and `?planForWindow=true`. `?options=true` also lists the company's non-empty Country Sets (empty unless the request is narrowed to one company); `level=countrySet` must be narrowed to one company. An `eachCountry` requirement is planned as one gap per country, sharing a `requirementKey`. At `level=theatre` a program with Target countries requirements is planned over the partner's target countries too, and partner minimums are reported as `blockers` (see below); a tier target's **Required at every level** requirements form a block with `kind: "programWide"` and their cost in `tierPlan.gateShortfall` |
| `GET /api/public/v1/reports/program-compliance-trend` | 12 months of compliance history plus a 12-month expiry-driven forecast, per program and specialisation. `?program=`, `?country=`/`?region=`/`?theatre=`. Target countries requirements are left out: the program's other requirements are reported and the program is named in `partialPrograms` (or in `unsupportedPrograms` when nothing else is left) |
| `GET /api/public/v1/reports/renewal-forecast` | Projected renewals vs lapses over the next 12 months, plus an at-risk-by-training breakdown. `?country=`/`?region=`/`?theatre=` |

`program-compliance-trend` and `renewal-forecast` are **separate endpoints, not
values for `{reportType}`** — passing their names to `/reports/{reportType}`
returns a 404.

On the two per-program endpoints, `?level=` decides which geography parameter is
read — `level=country` reads only `?country=`, `level=region` only `?region=`,
and so on — and each level counts only the requirements written at it. Elsewhere,
the narrowest of `?country=`/`?region=`/`?theatre=` wins.

All endpoints accept an optional `?companyId=` to narrow to a single granted
company; `training-records` also accepts `?theatre=`, `?region=`, `?country=`,
and `?activeOnly=true`. Asking for a company the key was **not** granted is
refused with a **400** naming the problem — it previously returned an empty
result, which an integration could not tell apart from a company that genuinely
holds no data, so a misconfigured key looked like an honest zero. The index
endpoint lists the company ids a key may use. (Program compliance figures are
scoped to the key's companies the same way.)

Country Sets belong to one company, and the same set name can mean different
countries for different companies. So a program report, roster or plan at
`level=countrySet` must be narrowed to **exactly one company** — a key granted
several companies must pass `?companyId=` — or it is refused with a **400**
("Select a single company to report on a Country Set"). The `countrySets` list
those endpoints return is likewise empty unless the request names a single
company.

**Target countries and minimums.** On a program with Target countries
requirements (`hasTargetCountries` in the program list), `level=theatre` is one
view over two populations: Theatre requirements over the theatre and Target
countries requirements over the partner's **target countries** — the members of
its By Theatre Country Set (`?countrySet=`, optional — it defaults to the set in
the partner's program settings) that lie inside that theatre. Such a request
must be narrowed to exactly one company; a program without Target countries
requirements keeps answering `level=theatre` for any scope. The report's `meta`
then adds `targetCountries` (the theatre, the set, the target countries, the
countries left out because they are outside the theatre, and the partner's
minimum with its source), and each requirement carries `population`
(`theatre` or `targetCountries`) and `populationLabel`. At `level=countrySet`,
`?countrySet=` is optional too — blank means the partner's By Country Set set —
and `meta` adds `countrySetMinimum` (the set, its countries and the partner's
minimum). On both views the `tiers` block adds `minimumCountriesGate`
(`view`, `required`, `counted`, `met`, `source`) — when `met` is false no tier
is reached. A roster on a Theatre view with target countries must pass
`?population=theatre` or `?population=targetCountries` (the row's own
`population`), or it is a 400. On the planning endpoint, `?options=true` marks
programs with `targetCountries: true`; a theatre plan of such a program is
planned over the same two populations (and needs one company), and each target
carries `targetCountries`, or `countrySetMinimum` on a Country Set plan. When a
partner's set holds fewer countries than its minimum, the target carries a
`blockers` entry (`view`, `areaName`, `required`, `counted`, `source`) that is
reported beside the plan rather than costed into it. Every program can be
planned at every scope.

Requests that exceed the per-key rate limit answer **429 with a `Retry-After`
header** giving the seconds to wait. The separate limit on *invalid*-key
attempts deliberately omits that header, so it tells an unauthenticated caller
nothing about when to try again.


**Compliance planning is returned as aggregates only.** The in-app planner also
shows *who* to certify — named candidates, the full eligible pool, and the
people whose training lapses inside the renewal window. None of those reach the
API. What a key receives is the roadmap, each requirement's gap and cost, the
requirements those expiries break, and the totals — enough to see the shape and
the price of a gap, without handing a third-party system a roster of named
staff. Nothing is lost analytically: the risk impacts are the aggregate view of
the same set the named renewal rows enumerate, and the totals carry its count.

### Machine-readable description

`GET /api/public/v1/openapi.json` returns an **OpenAPI 3.1** document covering
every endpoint above: its query parameters with their allowed values and
defaults, and a response schema for each. Point a client generator, Postman or
Swagger UI at it and you get a typed client without transcribing this table.

It is key-gated like everything else, so a generated copy is committed at
[`docs/openapi.json`](docs/openapi.json) for reading before you hold a key. Both
are built from the same source as the index endpoint, and a CI check fails if a
route grows a parameter the description does not mention — so the document
cannot quietly fall behind the API it describes.

One deliberate limitation: the eight report types under `/reports/{reportType}`
return rows whose columns differ per report, and the server does not type them,
so the document describes `data` as a free-form array rather than claiming a
shape the code does not guarantee.

### Freshness

The heavier endpoints — per-program compliance, compliance planning, the two
forecasts, training records and the report aggregates — are **cached for up to
30 seconds**, and their responses carry `Cache-Control: private, max-age=30`.
Two consequences for an integration:

- **Any change made in the app flushes the cache immediately**, so you will
  never see data from before an import or an edit. The window only ever holds a
  result that was correct when it was computed.
- **Polling faster than every 30 seconds buys you nothing.** A tight loop gets
  the same bytes back and still spends its share of the 120-requests-per-minute
  budget, so pick an interval that matches how often your data actually changes.

### Security

- **Off by default** — the whole API is disabled until a SuperAdmin enables it, and can be switched off again at any time (a global kill switch, checked before the key is even looked up). While off, every endpoint returns HTTP 503.
- **Read-only by design** — there are no write endpoints under `/api/public`, so a leaked key can never modify data.
- **Aggregates only where the in-app view names people** — the compliance-planning endpoint returns the roadmap, risk impacts and totals; the named-candidate, eligible-pool and named-renewal lists shown in the app are never returned over the API. The restriction is enforced by an allowlist that names the fields it emits, held to the shape of the underlying result by a compile-time check, so a person-level field added later cannot leak through it.
- **Company-scoped** — a key only ever sees data for its assigned companies.
- **Hashed at rest** — only a SHA-256 hash of the key is stored; the plaintext is shown once.
- **Rate-limited** — 120 requests per minute per key (excess requests get HTTP 429). Invalid-key attempts are separately throttled per IP (20 failures / 5 min).
- **Revocable & expirable** — disable, revoke, or expire a key at any time.

Keys are best used server-to-server. Serve the app over HTTPS and never embed a
key in browser-side code.

---

## Partner Programs

Partner programs are **fully data-driven**. Every distinct program name configured in **Admin > Program Data** automatically gets its own compliance dashboard at **Programs > _[name]_** — no code changes are required to add a new program. The dashboard at `/programs/[programName]` auto-adapts to how the program is configured.

### One company at a time

Compliance figures only mean something within a single company, so the dashboard reports on **one company at a time** and takes it from the **Company** switcher in the page header — the same switcher every other page uses. With the header set to **All companies** the dashboard asks you to choose one rather than picking for you. (It previously fell back to whichever company sorted first and drew a complete report without saying which one it was, and it carried a second Company dropdown of its own that could disagree with the header; both are gone.) A user with access to only one company never sees the prompt — their company is selected for them.

### One scope selector drives the page

A single **View** selector at the top of the dashboard — a **Level** dropdown (Global / By Theatre / By Region / By Country Set / By Country, limited to the levels the program has requirements at) plus a **Value** dropdown for the chosen level (which theatre/region/country set/country; hidden for Global) — drives the whole page. Each view reads **only its own level's requirements**. Picking a scope shows, for that scope, the **Tier Status** (for tiered programs) and the **one matching report**:

| Report shown | When Level is | Shows |
|---------|-----------|-------|
| **Country Report** | By Country (Program has Country-level requirements) | People in that country with each required training vs. the requirement |
| **Region Report** | By Region (Program has Region-level requirements) | Region requirements over the region's countries, each counted in total or in each country |
| **Country Set Report** | By Country Set (Program has Country Set-level requirements, and the selected company has at least one Country Set) | Country Set requirements over the countries in the selected company's set, each counted in total or in each country |
| **Theatre Report** | By Theatre (Program has Theatre-level or Target countries requirements) | People in that theatre with each required training vs. the requirement, plus Target countries requirements over the partner's target countries in that theatre (see below) |
| **Global Report** | Global (Program has Global-level requirements) | See below |

For a **tiered** program the **Tier Status** section appears above the report and reflects the same scope — at every level, including **By Region** and **By Country Set**, where it is worked out from that level's own requirements. It shows the partner's **highest tier achieved** and, for each tier, how many specialisations are achieved versus required — the tier box also **lists which specialisations** are currently achieved at that scope — plus any **Deployment** certification requirements (with distinct-holder counts and a per-theatre breakdown). With a "Compliance as of" horizon selected, the banner also shows the projected highest tier once certificates expiring within the window drop out. A tiered program's **Required at every level** requirements appear once, in their own card above the tiers with a single met / not-met badge; while any is unmet, every tier card says it is not reachable until they are. Only those written at the level being viewed are counted (on By Theatre, Theatre and Target countries ones).

The Country/Region/Country Set/Theatre reports display specialisations as columns with grouped rows showing the training name, required count, and attained count. On a Region or Country Set view a *total* requirement reads **N total**, while an *each country* requirement reads **N per country** and shows **X / Y countries met** with the lowest country's count and the total holders beneath it; expand it for a per-country breakdown (each country with its own holders, status and, under a projection, its own expiring count). The row is only met when every country is. Exports on these views add **Count Mode**, **Countries Met** and **Total Holders** columns, and the PDF lists the per-country breakdown under each each-country row. Attained values are colour-coded **green** (met) or **red** (not met). Click **View** on any attained cell to see the qualifying students. Where a specialisation has **Deployment** requirements (tiered programs in *per-achieved-specialisation* mode) they appear in a labelled **Deployment requirements** sub-section beneath the qualifying rows: a specialisation is still achieved on its qualifying requirements alone, but a tier that uses it also needs these deployment requirements, so they're surfaced here (with their own met/not-met state) rather than only inside Tier Status. The Global report shows the same deployment sub-section per specialisation card plus a **Deployment: Met / Not met** badge. Exports gain a **Purpose** column (Qualification / Deployment).

**Trained not certified.** On the Country, Region, Country Set and Theatre views, every **Certification** requirement gains a **Trained not certified** row under Attained: the people in the same population as Attained who hold a *current* instructor-led or OLX training that **leads to** the certification (the catalogue's "Leads to" setting, resolved per Full Title so every spelling counts) but do not currently hold it or any of its alternatives. A lapsed certification counts as not certified; an expired training does not count as trained. Its **View** button lists those people, grouped by the training they hold, with that training's dates. The rule is deliberately the same as Compliance Planning's "easy-win" candidates, so the dashboard and the planner point at the same people. It appears on Certification requirements only, because "Leads to" can only target a certification (Accreditation/ILT/OLX rows show a dash); a Certification requirement's Certification alternatives contribute their leads-to trainings too. The figure is an opportunity rather than a compliance state, so it is shown in neutral/amber rather than green/red. On an *each country* requirement it is the total across the area. Under a **Compliance as of** projection it stays at today's figure (labelled "as of today"). It is not shown on the Global view, in Tier Status, or in exports. The public API carries it as `trainedNotCertified` on each such requirement, and `?students=true&trainedNotCertified=true&trainingTitle=…` returns the roster.

### Target countries in the By Theatre view, and the By Country Set minimum

On a program with **Target countries** requirements ([Target countries and minimum countries](#target-countries-and-minimum-countries)) the **By Theatre** view gains a **Target countries** picker over the selected company's Country Sets. Its blank option, **Partner's configured set**, uses the set named in the partner's [Partner Specific Program Settings](#partner-specific-program-settings) settings (shown in brackets, or *none configured*). Theatre requirements are counted across the theatre and Target countries requirements over the **target countries** — the set's countries inside the viewed theatre — in the same report and the same Tier Status. Each requirement says which it was counted over ("Counted over EMEA (theatre)" / "Counted over Set A (target countries)"), and its **View** list is drawn from that same population. Any theatre can be viewed.

Above the report a line gives the number of target countries in the theatre, which set they come from, lists them, and shows the partner's **minimum** and whose rule it is (partner setting or program default). A blue note names any countries in the set that lie **outside the theatre** (they count toward nothing in this view). When the partner has **fewer target countries than its minimum**, a red *Minimum target countries not met* notice appears and **no tier is reached** — now or under a projection — until more countries are added; specialisations are still shown as achieved or not. Exports on this view add **Count Mode**, **Countries Met**, **Total Holders** and a **Population** column at the end, and the PDF also lists the target set, target countries, minimum and any countries outside the theatre. Other views' exports are unchanged.

The **By Country Set** view's set picker has the same **Partner's configured set** blank option, which it opens on. Above the report a line gives the number of countries in the set and the partner's minimum; with fewer countries than the minimum a red *Minimum countries in the Country Set not met* notice appears and no tier is reached. A partner with no Country Set configured is pointed at Admin › Partner Specific Program Settings. The tier cards say which minimum is keeping them unreachable.

### Global report — three presentations

The Global report auto-adapts based on the program's data:

- **Compliant-theatre count** — when Global rows have no specific training, the report shows how many theatres meet all of a specialisation's theatre-level requirements, against a target number of compliant theatres. Click the chevron for a per-theatre breakdown: one row per included theatre, with its count against each Theatre-level requirement and whether it qualifies.
- **Global count with per-theatre minimums** — when a requirement has a **Minimum per Theatre** value, each specialisation appears as a card with a **Compliant** / **Not Compliant** badge and a global attained/required total. Click the chevron to expand a per-theatre breakdown. The requirement is only **Met** when the global total is reached **and** every theatre meets its minimum.
- **Global head count** — when every Global row names a training and none has a per-theatre minimum, the report is the ordinary table: each requirement's attained and required figures are **people** (distinct holders worldwide), labelled as such.

All sections support export to CSV, Excel, and PDF. CSV and Excel are the flat data table; **the PDF mirrors the dashboard** — a section per specialisation with its Met / Not-met badge and the page's colour shading, deployment requirements as their own labelled block, and, for a tiered program, a **Tier Status** section carrying the tier ladder. Alternative trainings (OR logic) configured on a requirement count any qualifying training, deduplicated by student.

### Compliance as of — upcoming-expiry projection

A **Compliance as of** selector in the dashboard header lets you look ahead and see how upcoming certificate expiry will affect compliance. Pick **+3**, **+6**, or **+12 months** and every section recomputes compliance as it will stand on that future date — any certificate expiring within the window drops out of the counts (set it back to **Now** for today's snapshot).

Your **View** scope and the **Compliance as of** horizon are mirrored into the page address, so opening a person's record from a **View students** list and pressing **Back** returns you to the same scope rather than the dashboard's default one. It also makes a particular view bookmarkable and shareable as a link. A link naming a level or value the program no longer has falls back to the default view rather than showing an empty one.

### Compliance Planning

**Programs > Compliance Planning** (`/programs/planning`) is the **action layer** over the program dashboards: they show *where the gaps are*, this page shows *who to move, in what order, for the least effort*. It reuses exactly the same distinct-holder counting — and the same scope rules — as the dashboards, so the two never disagree.

The headline metric is **People to certify**: how many people still need to earn a certification to close the plan's gaps, deduplicated so one person whose single exam satisfies several requirements counts once.

The dedup applies to **certifications** as well as to named people. Where several specialisations require the *same* certification over the same population, one group of people earning it closes all of them — so three specialisations each needing 2 holders of one certification cost **2** people, not 6. Those requirements are tagged **shared** in the roadmap (and in the exported Roadmap sheet's *Shared with* column), with the other specialisations named on hover. The consequence is worth expecting: each specialisation block shows what it costs *on its own*, so the blocks can add up to more than the program's headline — the headline is the figure that counts a shared certification once.

Pick a **scope** (Global / Theatre / Region / Country Set / Country) and one or more **programs**, then choose a target per program. Region and Country Set are offered only when at least one program has requirements at that level; Country Set also needs the selected company to have at least one Country Set, and its list is that company's own sets.

- **Tiered program** → target a **tier** (the tool picks the cheapest specialisations to reach it) or specific specialisation(s). Reaching a tier only needs as many specialisations as the tier requires, so exactly that many are flagged **Recommended** — and they are chosen by what each one *adds* to the set, not by what it costs on its own. That matters because specialisations share certifications: one that reads "4 to certify" but shares half its requirements with a specialisation already recommended really adds 2, and is the better pick over one that reads 4 and shares nothing. Where a swap genuinely costs the same either way, the alternative is shown as **Equal-cost alternative** so you can take the one that suits the business better.
- **Flat program** → pick specialisation(s) or **all requirements**.

Mixed selections are supported in one plan (e.g. a tier in one program plus all specialisations in another). Below the metric cards the results are split into three tabs — **Plan**, **People** and **Renewals** (the last only while a renewal window is set) — and clicking a metric card opens the tab behind it. The tab, and which People list is showing, are kept in the page address with the rest of the plan.

- **Plan** — one card per target, **summary first**: the program and tier, the scope stated once, the **people to certify** figure, and a numbered **What it takes** checklist with one step per block the plan is costed against (the *Required at every level* block, then each recommended specialisation, or every specialisation of a flat target), each with a ✓ / ⚠ / ✗ status and what it adds. Already-achieved specialisations and equal-cost alternatives are named beneath it. Click a step to open its detail table. The detail tables all start collapsed; a specialisation that is neither recommended nor required sits under **Other options**. Inside a table, requirements already met are folded behind **Show N met requirements**, so what is on screen is what needs doing. A requirement shows its own name when it has one, otherwise its first certification and a **+ N alternatives** link that lists the rest. **Have / Need** has a small progress bar, the gap is a coloured pill, and a **Scope** column appears only where rows in one table are counted over different areas (one row per country, or target countries beside the whole theatre). **A certification is counted once** wherever it is accepted: a person certified in Cert A counts toward a specialisation that needs Cert A *and* toward a requirement for any of Certs A–H, so the two are not added together; a step that adds nobody for that reason reads **Covered by other steps**.
- **Aggregate roadmap** (the Plan tab's detail tables, and the exported Roadmap) — a per-specialisation, per-requirement breakdown (have / need, the gap, and how many candidates sit in each tier). For a tier target the headline names exactly the specialisations being recommended and the people each one adds, so its figures add up to **People to certify** rather than over-counting a shared certification. A specialisation block shows what it costs on its own and, where the two differ, what it adds given the others (`4 to certify · 2 more here`); the exported roadmap carries a **Role** column saying which is which.
- **"Who to certify"** — one row per person listing every gap they close (expandable), ranked cheapest-first: **Renewal (expiring)** (holds the certification today but it expires inside the renewal window — only offered when *Plan for this window* is on), **Easy win** (did the ILT/OLX that leads to the certification, needs only the exam), **Lapsed** (held the certification but it expired — needs a renewal), **Legacy upgrade** (holds a legacy certification whose replacement is the required one), then **Net-new** (needs the full path; reported as a count, not named people). Two columns — **Specialisation** and **Relevant training held** — show which specialisation(s) each person would help fulfil and every ILT/OLX (or legacy certification) they already hold that makes them a cheap candidate, and expanding a row explains each gap in **plain language** (what they've done and what passing the exam contributes to, worded for an easy win / lapsed renewal / legacy upgrade — a lapsed renewal names the certification they actually held and the date it expired). A requirement every tier needs shows as **Required at every level** in the Specialisation column, and an expanded row ends with **The same certification also counts toward**: every other requirement the person's certification would feed, already-met ones included (those are not counted as gaps closed, because they need nobody). The CSV/Excel export appends an **Also counts toward** column. Because a person can only be **spent once**, candidates are allocated across the whole plan — someone whose single exam closes the same certification in several places appears once.
- **"All eligible candidates"** — the **People** tab's **All eligible** toggle (beside **Recommended**) swaps in the **full pool**: everyone who already holds qualifying training and could be certified (not just the cheapest subset the plan nominates), so you can pick alternatives. Same columns, drill-down, and export; the export follows the list showing.
- **Renewals at risk** — the **Renewals** tab: one row per person, listing each certification they hold that expires within the selected window and its expiry date, led by a summary naming exactly which requirements their expiry breaks (e.g. `Cert A (+ 1 alternative): 16 → 3 / 5`). The CSV/Excel export keeps one row per person × requirement and adds **Held training** and **Expires** columns at the end. Each certification is either **On the recommended path** (the requirements the plan is costed against — these are where the renewals counted in *People to certify* come from) and **Reference** (requirements the roadmap dims because the plan doesn't route through them, marked **reference**; nothing here is counted, but their expiry is still real). It deliberately covers the whole roadmap rather than just the recommended path: for a tiered program the cheapest path can change as you widen the window, and scoping the list to it meant a **6-month window could show fewer at-risk renewals than a 3-month one**. The headline count is one per **person × certification**, matching the rows — someone with two certifications expiring counts twice.

#### Renewal window — seeing what upcoming expiry breaks

The **Renewal window** selector (Off / 1 / 3 / 6 / 12 months) projects compliance forward, using the same treatment as the program dashboards' *Compliance as of*:

- Attained figures read **current → projected** (e.g. `16 → 3`) with a **▼N expiring** note.
- A requirement or specialisation that is met **today** but falls below target by the end of the window is shaded **amber** and badged **"At risk in Nmo"** next to its green **Achieved** badge — it is compliant now and will not be then. Its checklist step reads **Met now · at risk in Nmo**.
- The target headline says so too, rather than reporting "fully compliant — nobody left to certify".

By default the window is **informational**: the KPIs and "Who to certify" still answer *what is broken today*. Tick **Plan for this window** to fold it in — gaps are sized from the projected figure, **People to certify** includes the renewals needed to hold compliance through the window, and those people appear in "Who to certify" as **Renewal (expiring)** candidates. For a tiered program this can change which specialisations are **Recommended**, since one that lapses inside the window no longer counts toward the tier.

Compliance Planning reports on **one company at a time** for the same reason the program dashboards do, and asks you to pick one from the header switcher if **All companies** is selected.

A tiered program's **Required at every level** requirements form their own block at the top of the roadmap, badged **Every tier**. A tier target always pays for them on top of the specialisations it recommends (and a specialisation sharing a certification with them is ranked on what it adds beyond them), so the tier headline includes them; an **all requirements** target includes them too, while a **specific specialisation(s)** target leaves them out because they belong to no specialisation.

Every program can be planned at every scope. Under the **Theatre** scope, when a selected program has **Target countries** requirements, a **Target countries from** picker appears (if the company has Country Sets): its blank option, **Partner's configured set**, uses each program's own target set from Partner Specific Program Settings and names the set used once the plan loads; or pick one set for every program. Such a program is planned over both its areas at once — Theatre requirements across the theatre, Target countries requirements over the target countries inside it — with each roadmap row saying which, and someone certified in a target country counts toward that country *and* the theatre-wide figure, so the two are never charged twice. Under the **Country Set** scope a blank set means each program's own partner set, so a plan runs without choosing one. Each target card shows its target countries or its Country Set with the minimum, and a blue note names set members outside the theatre. If the partner's set holds fewer countries than its minimum, a red **blocker** leads the target ("Name N more target countries in EMEA in Admin › Country Sets", or "Add N more countries to Set A…"): no tier is reached until that is done and no amount of certifying fixes it, so it is never counted in **People to certify**, while the gaps over the countries the partner does have are still costed. The whole-plan export adds a **Blockers** section (with **View** and **Theatre / Country Set** columns) when there is one, and on a plan that includes a program with Target countries requirements its CSV/Excel roadmap and requirements-at-risk sections end with a **Population** column (other plans' spreadsheets are unchanged).

Each scope plans against **only its own-level requirements**, exactly like the dashboards: planning one country shows that country's Country-level requirements, not the theatre-wide requirement above it (select the theatre to plan against theatre-level requirements); a region plans its Region requirements and a country set its Country Set requirements. A requirement counted **in each country** is planned **country by country** — each country's gap can only be closed by people in that country, so a shortfall of 1 in one country and 2 in another is 3 people to certify. The roadmap folds those countries under one **N × Cert — each country** row that expands per country, and CSV/Excel carry one row per country with **Count Mode** and **Country** columns appended. People certified to close per-country gaps also count toward a *total* requirement on the same certification in that area, so the two are never charged twice. An **Export report** button in the page header downloads the **whole plan** as one file — a KPI summary, the aggregate roadmap, the "Who to certify" list, a **Requirements at risk** section, and the renewals-at-risk list — as CSV, Excel (one sheet per section), or PDF. **CSV and Excel keep the wide machine-readable tables** — every column, including the ones the page keeps out of sight — while **the PDF mirrors the page**: the coloured metric cards, the projection note, a card per specialisation with its badges and shared-certification footnote, the combined `4 → 2 / 4` figures under the same red/amber/green shading, each candidate's reasons as indented lines beneath their row, the renewals split into the same two cards the page shows, and an explanation instead of an empty header row where a section has nothing in it. CSV and Excel flatten that split into an **On recommended path** column on both the renewals and the requirements-at-risk tables. With a window selected the CSV and Excel roadmap gains **Projected**, **Expiring**, **Projected gap** and **Projected achieved** columns, and the file name carries a `-plusNmo` suffix (plus `-planned` when planning for the window). The candidate list and the renewals list also keep their own per-section export buttons for a quick single-table download. This release is a **live view** (no saved plans yet).

Your selection — scope, programs and targets, the renewal window and **Plan for this window** — is mirrored into the page address, so opening a person's record from "Who to certify" or "Renewals at risk" and pressing **Back** returns you to the same plan instead of an empty one. It also makes a plan bookmarkable and shareable as a link.

- Attained figures display as **current → projected** (e.g. `5 → 3`), with a **▼N expiring** note showing how many people lose a qualifying certificate within the window.
- Requirements (and theatres) that are compliant today but will fall below their requirement by the chosen horizon are shaded **amber** with an **At Risk** status — an early warning to schedule renewals before compliance breaks. Green stays compliant through the horizon; red is already non-compliant today.
- Section exports reflect the selected horizon and the file name carries a `-plusNmo` suffix: CSV and Excel gain **Projected**, **Expiring**, and **Projected Compliant** columns, while the PDF folds the same figures into the combined cells and amber shading it already mirrors from the page.

---

## Offerings

**Offerings** track a partner's ability to deliver a **joint product offering** —
for example, an offering might require capability across several specialisations
such as cloud security, browser security and next-gen firewall. Each offering
bundles one or more **specialisations** (the same list as
**Admin > Specialisations**), and each specialisation lists the supporting
trainings (Certifications, Accreditations, ILTs, OLXs) needed to deliver it —
with **alternatives** (any one counts) and a **minimum required** number.

Offerings are **company-scoped**: each offering belongs to one company, so a
company has its own set of offerings and only users (and API keys) with access to
that company can see or manage them. Offering names are unique **per company**, so
two companies can each have an offering with the same name.

Offerings appear in their own **Offerings** section in the sidebar (one child
link per offering you can see, generated automatically) with a dashboard at
`/offerings/[name]`. That sidebar list **follows the company selected** in the
header switcher, so you only see the offerings belonging to the company you are
working in; under **All companies** every offering you can see is listed, each
labelled with its company name in brackets (`Offering 1 (Company A)`).

The **Offerings** index itself is a card per offering — the same cards as
**Admin > Offerings** — showing the description plus how many specialisations and
supporting-training requirements it holds, and, under **All companies**, a badge
naming the company it belongs to.

### Configuring offerings

Under **Admin > Offerings** (available to a company's Admins as well as
SuperAdmins):

- **New Offering** — pick the **company** it belongs to, then enter a name,
  description, link and the specialisations it covers.
- On the offering's editor page, for each specialisation add the supporting
  trainings (type + training + a minimum count + optional alternatives).
- **Import / Export** — round-trip the whole structure as CSV/Excel (with a
  downloadable template and a dry-run validation preview). Export includes a
  **Company** column; import loads every row into a single company you pick and is
  a per-offering overwrite scoped to that company.

When you create an offering for — or import offerings into — a company other than
the one you are currently viewing, the header company switcher moves to that
company so you land on what you just changed rather than on the previous
company's (unchanged) list. The sidebar's Offerings list refreshes at the same
time. Under **All companies** the selection is left alone, since the new data is
already in view.

The page header shows a **Last imported** date/time for the **company currently
selected** in the header switcher (the most recent offerings import system-wide
when **All companies** is selected); if the selected company has never had an
offerings import, the line is blank.

### Viewing an offering — Onshore, Nearshore & Offshore

Open an offering and choose a **Country** or **Region**. Nothing is shown until
you make a selection. For each specialisation you then see, per required
training:

| Column | Meaning |
| --- | --- |
| **Onshore** | Distinct people holding the training in the selected country (or the region's countries), shown as `attained / required` with a **Met / Not met** badge. |
| **Nearshore** | The rest of that country/region's **theatre** — every other country in the theatre, with the onshore countries removed. The wider in-theatre capability available to support delivery. |
| **Offshore** | Everyone **worldwide** holding the training, with the onshore countries removed (so it includes the nearshore people plus every other theatre). Nearshore and Offshore are informational — they don't change the Met status. |

#### The delivery-geography map

Above those tables the page draws a **world map**, so you can see how far away
your delivery capability is without holding a map in your head. The tables are
always shown underneath it &mdash; the map is an addition, never an alternative
to them. A **Show** dropdown on the card picks between two maps of the same
data:

| Show | What it draws |
| --- | --- |
| **Delivery geography** (default) | The three geographies from the table, as three shades. |
| **Where the people are** | How many people hold **one** training, country by country. |

Both choices, and the requirement the second one is drawing, are kept in the
page address alongside the country or region, so a view can be bookmarked or
shared and comes back intact after **Back**.

Because the three geographies **overlap** &mdash; Offshore is everyone
worldwide minus Onshore, so it already contains everyone Nearshore &mdash; a
country cannot be given two colours. The map therefore shades three
non-overlapping groups, and the legend says how they relate:

| Shade | Meaning |
| --- | --- |
| **Onshore** | The selected country, or the countries in the selected region. |
| **Nearshore = Offshore in theatre** | The rest of that theatre. Part of Offshore. |
| **Rest of world = Offshore elsewhere** | Everywhere else. The other part of Offshore. |
| **No data** | A country your Region Data does not list. |

Take the two Offshore shades together and you have the Offshore figure from the
table.

#### Where the people are

The second map shades countries by **how many people hold one particular
training** &mdash; pick it from the **Requirement** dropdown next to the switch.
It is per requirement, not per offering, precisely so the picture reconciles
against something you can read: add up the countries in the **Onshore** list and
you get that row's Onshore figure, and the same for Nearshore and Offshore. Add
up each band over *its own* countries only &mdash; the whole map is not any of
the three, because Offshore already contains Nearshore.

Two shades that look similar mean very different things, so the map keeps them
apart:

| Shade | Meaning |
| --- | --- |
| The palest step of the scale | **Zero.** The country was counted and nobody there holds the training. |
| Neutral grey | **No figure.** The country is outside this offering's geography, so it was never counted. |

It is a single-colour scale on purpose. A red/green one would read as a
per-country pass or fail, and that would be false for the same reason as above:
a requirement is met by the onshore countries **collectively**. **Met** and
**Not met** stay on the tables.

Two things the map deliberately does **not** do. It does not say whether a
requirement is met: a requirement is met by the onshore countries
**collectively**, so people spread across several countries can satisfy one
that no single country meets on its own. That is why nothing on it is red or
green &mdash; a country's shade is a distance, never a verdict. And it never
quietly leaves a country out: any country in scope without an **ISO Code** in
Region Data (or with a code the map has no outline for) is counted in an amber
notice under the map, with a list you can expand. Filling those codes in on
**Admin &rarr; Region Data** is what completes the picture.

The map is included in the PDF export when **Include charts &amp; metrics in
PDF** is ticked in the Export menu, legend and all.

Figures are scoped to the offering's company. Click **View** on any count to list
the people behind it, and use **Export** for the current view. The selected
level and value, the chosen map and its requirement are all mirrored into the
page address, so opening a person's record and pressing **Back** returns you to
the same view instead of an empty selector — and a view can be bookmarked or
shared as a link. A link naming a requirement the offering no longer has falls
back to the first one rather than showing you an empty map.
Offerings are
included in both full and config backups (a config restore, which carries no
companies, lands offerings on the target's oldest company for you to reassign),
and are queryable via the public API (`GET /api/public/v1/offerings`, scoped to
the key's companies, with optional `?country=`/`?region=` for compliance figures).

---

## Data Model

### Training Types

| Type | Description |
|------|-------------|
| **Certification** | Formal certification exams |
| **Accreditation** | Accreditation programmes |
| **Instructor-Led Training** | Classroom or virtual instructor-led sessions |
| **OLX** | Online learning experience. Either a single online training or a parent that bundles multiple **OLX Sub-Items** &mdash; the parent counts as completed once a student finishes every sub-item. Like an ILT, an OLX can lead to one or more Certifications. |
| **OLX Sub-Item** | A component of a parent OLX. Sub-items can be shared across multiple parents. Imports flag a row as a sub-item by populating the **Parent Training Title** column (comma-separated for multi-parent membership). |

### Product Types

Product types are an admin-managed list (not a fixed set), maintained in **Admin > Product Types**. Add, rename, or remove the product types that fit your catalogue; each training is assigned one. Product types in use by training data cannot be deleted until those trainings are reassigned.

### Function Types

Sales, Pre-Sales, Deployments

### Program Requirement Levels

| Level | Counted over | Count mode |
|-------|--------------|------------|
| **Country** | One country | Total |
| **Region** | Whichever region is viewed — its countries | Total, or In each country |
| **Country Set** | Whichever of the company's [Country Sets](#country-sets) is viewed — its member countries | Total, or In each country |
| **Target countries** | In the By Theatre view: the partner's target countries — its target Country Set's members inside the viewed theatre | Total, or In each country |
| **Theatre** | One theatre | Total |
| **Global** | Everyone (optionally with a per-theatre minimum) | Total |

A **Country Set** is a named group of countries from Region Data that belongs to one company and is managed by that company's Admins; a country may belong to several of a company's sets. Two companies may each have a set with the same name holding different countries, so a Country Set view always reports on one company at a time. The Country Set *requirements* on a program are the same for every company.

The By Theatre view counts **Theatre** requirements across the theatre and **Target countries** requirements over the partner's target countries inside it, together ([Target countries and minimum countries](#target-countries-and-minimum-countries)). A tiered program may also carry **Required at every level** requirements, which belong to no specialisation or tier and are required by every tier.

### Expiry

All training completions have an automatically calculated expiry date. The Dashboard shows how many are expiring within 1, 3, and 6 months.

---

## Exporting Data

Export functionality is available on the following pages:

| Page | What is exported |
|------|-----------------|
| **Admin > Region Data** | Country and Region |
| **Admin > Training Data** | Training Title, Full Title, Type, Product, Function, Link, Certification, Parent Training Title, Legacy, Replacement |

| **Reports** | Full report results with all columns |

The **Link** column holds a web address and accepts `http://` and `https://` only; on import, a row with anything else is reported and its link left empty, while the row itself is still imported.

Each export supports three formats:

- **CSV** — Comma-separated values, compatible with any spreadsheet application. A value that would otherwise be read as a spreadsheet *formula* rather than text (one starting with `=`, `+`, `-` or `@`) is marked as text, so a name or title that came in through an import cannot take effect in the spreadsheet of whoever opens the file. Numbers and percentages, including negative ones, are exported unchanged.
- **Excel** — `.xlsx` format for Microsoft Excel.
- **PDF** — Formatted table document. Automatically switches to landscape orientation when there are more than 5 columns. On **Compliance Planning** and the **program compliance dashboards** the PDF is laid out to mirror the page instead — cards, badges, combined figures and the same red/amber/green shading — while their CSV and Excel exports stay the wide machine-readable tables.

Click the **Export** button and select the desired format. For reports, the export respects any active filters — only the currently displayed results are exported.

### Including charts and metrics in a PDF

On report pages the Export menu also offers **Include charts & metrics in PDF**. Leave it
ticked (the default) and a PDF export opens with the report's KPI metric cards, then
pictures of its charts laid out as they are on the page, then the data table. Untick it
for a data-only PDF; the choice is remembered on your device.

A few things worth knowing:

- **The charts keep the page's layout.** Charts that sit side by side on screen sit side
  by side in the PDF, in the same proportions — a wide bar chart beside a smaller donut
  prints 2:1, just as it looks in the browser — and a chart that spans the page keeps the
  full width. If your browser window is narrow enough that the report stacks its charts,
  the PDF stacks them too, so the file always matches what you were looking at.
- **The metric cards are drawn, not photographed**, so the numbers stay sharp at any zoom
  and can be selected and searched in a PDF reader.
- **PDF only.** CSV is a plain-text format and cannot hold a picture, and the Excel
  writer cannot embed one, so the option is named for the format it applies to — CSV and
  Excel exports are unaffected either way.
- **Charts always print on a light background**, whichever theme you are using, so a
  report exported in dark mode looks the same as one exported in light mode. If you use
  dark mode you will see the charts briefly turn light while the export is prepared.
- **What you see is what you get** — the captured charts and metrics reflect the filters,
  grouping and date range in force at the moment you export.
- A chart that is not on screen — for example a panel showing "no data" for the current
  filters — is simply left out of the PDF.
