# Mahakaal Realtors

[Website](https://mahakaal-realtors.convivialounce16.chatgpt.site) · [Broker inbox](https://mahakaal-realtors.convivialounce16.chatgpt.site/inbox)

A property brokerage website for buyers, tenants and owners. The property cards and generated photos are examples. Owners submit requests for review. Visitors can also reach the broker by phone, WhatsApp or Instagram.

## Development

Use Node 22.13 or later. Run these commands in this directory on Linux or macOS.

```sh
npm ci
npm run build
for file in drizzle/*.sql; do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$file"
done
npm run dev
```

Apply the migration loop once to a fresh local database. For an existing database apply only new files in order.

## Project files

- app/page.tsx contains the property catalogue, search controls and enquiry forms.
- app/globals.css handles desktop and mobile styling.
- app/contact.ts provides the initial public contact settings. Saved settings take precedence.
- app/inbox/page.tsx displays enquiries to the owner and edits public contact details.
- app/api contains the public contact reader, enquiry submission endpoint and protected inbox API.
- db and drizzle contain the D1 schema and versioned migrations.
- public contains the photos and brand icon.

## Hosting

This is a source snapshot for a Vinext Worker on ChatGPT Sites with a D1 binding named DB. GitHub Pages alone cannot run these server routes. This branch does not automatically deploy to the live website.

For a new deployment use your own Sites project ID in .openai/hosting.json. Configure the runtime secrets BROKER_EMAIL (owner sign-in email), LEAD_KEY_V1 and LIMIT_KEY (two independent 32-byte cryptographically random values encoded as base64). Use separate local test secrets in an ignored .dev.vars file. Never commit those values or log them. Keep the original LEAD_KEY_V1 available for as long as records need to be decrypted. Changing it without re-encrypting existing rows will make those records unreadable. Use only behind trusted Sites authentication that sets and protects the identity headers. Never trust client-supplied identity headers on a standalone host.

No customer records, private owner settings or deployment credentials are included.
