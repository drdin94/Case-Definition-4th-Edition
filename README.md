# Case Definitions for Infectious Diseases in Malaysia, 4th Edition 2026

An interactive reading guide for doctors and nurses, built for phone, tablet and computer. It covers the 58 diseases in the 4th edition and compares them with the 3rd edition (January 2017).

> **The official version is the published PDF.** The text here was extracted automatically and may contain errors. Check the PDF before acting on anything shown here.

## What you can do

- Look up a disease and see at the top how fast to notify it, who to notify, the notification type and whether laboratory confirmation is required.
- Search by disease name, ICD-11 code, symptom or abbreviation.
- Browse diseases by notification time.
- See what changed since the 3rd edition, including changed notification times.
- Compare a disease's text with the 3rd edition sentence by sentence.
- Look up abbreviations in the glossary.
- View the notification forms from the appendices and download each one as a PDF.
- Send feedback from the About page, through your own email app. Do not include patient details.
- Choose an Auto, Light or Dark theme with the button at the top.

## Install it as an app

Use the **Install** button at the top, or the steps below. After one visit with internet, the guide also works offline.

| Device | How to install |
|---|---|
| Android (Chrome) | Open the menu, then choose **Install app** or **Add to Home screen**. |
| iPhone or iPad (Safari) | Tap **Share**, then **Add to Home Screen**. |
| Computer (Chrome or Edge) | Click the install icon in the address bar. |

Open the guide online from time to time so that corrections reach your device.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 24.

```sh
npm ci
npm run dev
```

Offline mode is switched off in `npm run dev`. To try it, use the built site:

```sh
npm run build
npm run preview
```

## Test

```sh
node test/sections.test.mjs
node test/sw.test.mjs
npm run build
```

## Publish with GitHub Pages

1. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to the `main` branch. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.

## Project layout

| Path | Contents |
|---|---|
| `src/` | The site (React, TypeScript, Tailwind CSS, Motion, GSAP, Three.js) |
| `public/data/content.json` | Disease text, comparison, notification details and glossary |
| `public/forms/` | Forms and tables shown as images from the official PDF |
| `pwa/` | Offline service worker and app icon script |
| `test/` | Checks for the content and the offline rules |

`content.json` and the images in `public/forms/` are generated from the official PDFs by scripts that are not part of this repository.

## Copyright

Copyright of the source text: Ministry of Health Malaysia, with acknowledgement to the Director of Disease Control Division.

## Created by

Dr. Muhammad Izzuddin bin Zulmat, Medical Officer, Seksyen Kawalan Penyakit Berjangkit & Survelan, Pejabat Kesihatan Kawasan Kinabatangan.
