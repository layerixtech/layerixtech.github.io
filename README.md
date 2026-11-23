# Layerix Technology website

Static website for Layerix Technology. It uses plain HTML, CSS, and JavaScript, with no build step and no dependencies.

## Run locally

Serve the folder with a local web server. The INVOZA pages use clean folder URLs (`apps/invoza/`), which do not open correctly from the file system:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

Fonts (Inter and Manrope) load from Google Fonts. Without an internet connection, the site falls back to system fonts.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Corporate homepage: hero, brand portfolio, about, MakersLab feature, CTA |
| `apps/invoza/` | INVOZA product page (invoicing and business management app) |
| `apps/invoza/privacy-policy/` | INVOZA privacy policy |
| `apps/invoza/terms/` | INVOZA terms and conditions |
| `apps/invoza/data-policy/` | Where INVOZA keeps data, cloud backup and protection |
| `apps/invoza/data-deletion/` | How to delete an INVOZA account and its data |
| `apps/invoza/refund-policy/` | INVOZA is free, so there is nothing to refund |
| `apps/invoza/support/` | INVOZA support contact and common questions |
| `apps/invoza/privacy/`, `apps/invoza/delete-account/` | Redirects for the URLs the app and Play listing use (`<site>/privacy`, `<site>/delete-account`) |
| `fitsora-privacy.html`, `fitsora-terms.html`, `fitsora-delete-account.html` | FitsOra legal pages: still published for a possible Play listing, but unlinked and `noindex` while FitsOra is paused |
| `layerix-3d.html` | 3D printing and custom products, with the Mini Bicycle Keychain featured |
| `machfora.html` | Maker products, kits, and workshop solutions |
| `makerslab-consulting.html` | Institutional consulting with process, spaces, NEP 2020 notes, and an enquiry form |
| `co-founders.html` | About page and co-founder profiles (placeholders) |
| `contact.html` | Enquiry categories, a validated form, and contact details |

## Structure

```
assets/
  style.css     Design tokens (colour, type, spacing, radius, shadow) and all components
  main.js       Navigation, dropdown, footer year, reveal-on-scroll, form validation + mailto
  img/
    layerix-logo.png           Full logo with tagline (transparent, high resolution)
    layerix-lockup.png         Horizontal logo used in the header and footer
    layerix-mark.png           Stacked-layers symbol (favicon, CTA watermark)
    layerix-logo-original.png  The original 179x163 logo from the first site version
    fitsora-*.png              FitsOra app symbol and screens (kept while FitsOra is paused)
    invoza-logo.svg            INVOZA app logo
    invoza-icon-512.png        INVOZA app icon (social image)
    invoza-screen-*.png        INVOZA screens (540x960) showing sample data
    layerix3d-*.png            CAD renders of the Mini Bicycle Keychain
    machfora-illustration.svg  Temporary illustration (no Machfora assets exist yet)
    makerslab-plan.svg         Illustrative makerspace floor plan
    cofounder-muskan-yogi.jpg  Co-founder portrait (800x1000, 4:5)
```

The header and footer are repeated on every page and marked with `site-header:start/end` and `site-footer:start/end` comments. If you change one, change every page, including the FitsOra legal pages and the pages under `apps/invoza/`. Pages in subfolders use `../../` or `../../../` in front of every link and asset path.

FitsOra is paused. Its product page is in `../archive/fitsora/`, with instructions for bringing it back in `RESTORE.md`.

## Before publishing

- **Email:** the contact address is `layerix.india@gmail.com`, set in `assets/main.js` (`CONTACT_EMAIL`) and in the HTML. Search the project for it if it ever changes.
- **Co-founders:** the page has one profile (Muskan Yogi). To add another, copy the `<article class="profile">` block in `co-founders.html` and give it a new portrait in `assets/img/` (800x1000).
- **Contact form:** it uses `mailto:`. It opens the visitor's email app with a drafted message and never sends or stores anything itself. It does not work on devices without an email app. The page says this clearly and offers a copy-to-clipboard fallback. For reliable delivery, connect a form backend such as Formspree, Netlify Forms, or your own API, and never put secret keys in front-end code.
- **INVOZA policies:** filled in on 24 November 2026 (developer Layerix Tech, 234 Lado Sarai, New Delhi 110030; grievance officer Muskan Yogi; courts at Delhi). The pages name no email provider or database region. Keep them in step with the app's own `site/` templates and `LegalText`, and have them reviewed before publishing.
- **INVOZA download link:** the app is not on Google Play yet. When it is, add a "Get it on Google Play" button to `apps/invoza/index.html`.
- **Domain, canonical links and sitemap:** canonical links are root-relative. When the domain is known, run `python tools/make-sitemap.py https://your-domain` from the project folder. It makes canonical, `og:url` and `og:image` absolute, writes `sitemap.xml`, and adds it to `robots.txt`.
- **FitsOra name:** the app's own logo artwork reads "FitSora" and its README uses "Fitsora", while this site uses "FitsOra". Choose one spelling and use it everywhere.
- **NEP 2020:** the content describes planning support only. It does not claim approval, certification, or compliance.
