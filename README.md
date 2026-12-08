# NGA-Fin Suite

NGA-Fin Suite is a Vite/React finance and audit app for Nigerian non-profits. It includes a sample-data demo and a cPanel PHP/MySQL-backed live workspace with authenticated multi-user roles.

## Local development

Prerequisite: Node.js 20.19+ (or 22.12+).

```sh
npm install
npm run dev
```

The demo runs locally without a database. The Live workspace requires PHP 8.1+ with PDO MySQL on the same cPanel origin.

## cPanel MySQL setup

1. In cPanel, create a MySQL database and database user, and grant the user access to that database.
2. Open the database in phpMyAdmin and import `database/schema.mysql.sql`. For an existing installation, run `database/role-access-upgrade.mysql.sql` once instead of re-importing the schema.
3. Copy `backend/config.example.php` to a private file outside the subdomain's document root, such as `/home/CPANEL_USER/nga-fin-config.php`. Fill in the cPanel database name, username, password, and exact origin `https://nga-fin.gecnigeria.org`. Never upload this config into the public web directory.
4. Run `npm ci && npm run build`, then upload the **contents of `dist/`** to the subdomain document root. This includes `api.php`, `.htaccess`, the SPA assets, and the legal pages. Ensure the subdomain has a valid HTTPS certificate.
5. Keep a private source checkout outside the document root so the CLI helper is available without publishing backend source. From cPanel Terminal, run `NGA_FIN_CONFIG="$HOME/nga-fin-config.php" php /home/CPANEL_USER/private-app/backend/create-platform-user.php` once per GECN staff account. The script prompts for email, role, and password without placing credentials in Git.
6. Test an enterprise request, then verify payment with a Finance Verifier account and provision it with a different Provisioning Admin account. The invited Executive Director becomes the organization owner and can create role accounts.

The PHP API uses PDO prepared statements, HttpOnly same-origin sessions, CSRF checks, role checks, and server-side database credentials. Only the Executive Director can provision organization role accounts. Each account receives a generated temporary password that is displayed once; share it privately. The user must change it before any workspace actions are allowed. Non-owner users only receive their own records and explicitly assigned pending approval work from the API; the Executive Director has organization-wide oversight. Do not expose MySQL credentials to the browser or commit the private config file. Use fabricated records during testing.

The MySQL schema covers organizations, memberships, projects, grants, accounts, budgets, vendors, purchase orders, transactions, journal entries and lines, approvals, compliance filings, invites, enterprise sales, and audit logs. Project and grant creator attribution supports role-scoped record access. The API appends audit events and rechecks every organization/staff role on the server.

The original nine-role demonstration app remains available under **Demo roles** and always uses sample data; role privacy and account controls apply to **Live multi-user testing**, which uses PHP sessions and MySQL. Local Vite development does not include a PHP runtime; test the Live workspace on the cPanel subdomain.

## Enterprise plan requests

The workspace chooser's Enterprise plan form creates a public request for the fixed test plan price of ₦20,000 annually. A payment reference may be submitted, but the app does not collect or verify payment automatically. A Finance Verifier must confirm the payment with the bank or payment provider outside the app before a different Provisioning Admin can provision the organization.

Use `php backend/create-platform-user.php` from cPanel Terminal for each staff account, with `NGA_FIN_CONFIG` pointing to the private PHP config. Assign distinct `enterprise_support`, `finance_verifier`, and `provisioning_admin` users. Support can reject requests, Finance records externally confirmed payment, and a different Provisioning Admin creates the tenant and seven-day email-bound Executive Director invite. The app does not send or generate shared client passwords.

No online payment provider is configured. Automated checkout and webhook verification require choosing and configuring a provider (for example, Paystack, Flutterwave, or Stripe) and should be added before accepting public online payments. Public forms should also receive CAPTCHA/rate-limit protection before a broad production launch.

## GitHub Actions

GitHub Actions runs the TypeScript checks, MySQL schema/PHP checks, tests, and Vite build on pushes and pull requests to `main` or `master`. The artifact can be deployed to cPanel. GitHub Pages is not used because this app includes paid enterprise plan requests.

## Checks

```sh
npm test
npm run lint
npm run build
```
