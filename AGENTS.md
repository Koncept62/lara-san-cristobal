## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Cookie consent (added 2 Dec 2026)
- In-house consent, no third-party banner. `public/assets/js/consent.js` is a site-specific copy of Claude-Code/tools/consent.js, extended for English/Spanish and the Taggbox Instagram feed. Loaded once in `src/layouts/Layout.astro` with data attributes (Clarity ID, storage key `lsc-consent`, privacy URLs, colours).
- Clarity and Taggbox load only after Accept; Clarity Consent API v2 signal is sent. Footer has a "Cookie settings" link (`data-cookie-settings`) on every page.
- Privacy policies: `src/pages/privacy-policy.astro` and `privacy-policy-es.astro`, updated 2 Dec 2026. Open: company RFC not stated (none on file); retention set to 24 months.
- Mailchimp: every enquiry form has an optional "listing updates" checkbox (`marketing`). `netlify/functions/form-submit.mjs` adds the person to Mailchimp only when `marketingConsent === true`; the enquiry still reaches Lara via Netlify Forms. The footer and Notes subscribe forms are front-end only and do not submit anywhere yet.
