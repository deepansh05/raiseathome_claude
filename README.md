# Raise at Home website

Static website for Raise at Home (raiseathome.com): live online and at-home learning for children aged 3 to 15.

## Folders

- `site/` is the finished website. Upload or deploy this folder as it is. `index.html` is the home page.
- `src/` holds the source used to build `site/`:
  - `build.py` builds every page, UPI QR codes and the printable PDFs.
  - `content.py` holds Parent Corner articles, free resources, and the parents' terms and refund policy.
  - `site.css` and `site.js` are the shared styles and scripts.
- `photos/` and `media/` hold the original photos and the founder video.

## Updating the site

1. Edit the text in `src/content.py` (articles, resources, terms) or `src/build.py` (pages).
2. Rebuild: `python3 -I src/build.py` (needs Python 3 with Pillow and qrcode, and Google Chrome for the PDFs).
3. Commit the changed `site/` folder.

To update the brochure, replace `media/brochure/RAH-brochure-all-ages.pdf`, run `python3 -I src/make_brochure.py` (needs pdftoppm), then rebuild.

To change the watercolour maps under "Where we are", edit the pins in `src/tools/make_map.js`, run it and then `python3 src/tools/map_webp.py` (steps are at the top of the file), then rebuild.

To change the painted garden behind the footer, edit `src/tools/footer-painting/garden.js` and follow the steps at the top of `paint.js` in that folder, then rebuild.

To add a Parent Corner article, add an entry at the top of `ARTICLES` in `src/content.py` and rebuild.

## Payments and forms

- Payments use UPI to the Raise at Home HDFC SmartHub Vyapar account. Each pay button opens a UPI app on phones and shows a QR code on laptops. Families outside India arrange payment on WhatsApp.
- The demo-class form has no server. It sends the parent's details to the Raise at Home WhatsApp number.

## Parent login

`site/my-classes.html` lets parents log in (Google or email), plan the month's classes, cancel up to 2 classes a month at least 2 days ahead, and book make-up classes. The team confirms plans on `site/admin.html`. It runs on Firebase's free plan: see `firebase/SETUP.md` to switch it on.

## Hosting

The site is published with GitHub Pages by the workflow in `.github/workflows/pages.yml`, which publishes the `site/` folder as the top of www.raiseathome.com on every push to `main` (Settings > Pages > Source: GitHub Actions; custom domain `www.raiseathome.com`). `site/404.html` (copied from `src/404.html` by the build) forwards old `/site/...` links and old GoDaddy page names to the right page. DNS stays at GoDaddy: `www` is a CNAME to `deepansh05.github.io`, and the bare domain has GitHub Pages' four A records (185.199.108.153, .109, .110, .111), so `raiseathome.com` redirects to `www`. Email stays on GoDaddy (MX `smtp.secureserver.net` / `mailstore1.secureserver.net`).
