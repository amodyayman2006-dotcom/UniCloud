# UniCloud (core version)
`npm install`, then `npm run dev`. Deploy: push to `main`, set Settings > Pages > Source to GitHub Actions.

## Student data
The list is stored encrypted in `src/roster.enc.json` (see `scripts/encrypt.mjs`). This hides names from the files but is not real security: anyone who knows a student ID and the default password can sign in.

## Manual test checklist
Student sign-in, wrong password, password change, new account, guest, upload/download/rename/delete, per-account files, balancer with a disabled server, Arabic RTL, dark theme, mobile menu, install, offline reopen.

## Limits
Local demo with no backend: no sync between devices, no live collaboration, simulated cloud labs, and a study helper that is not an AI model. Not included: file version history, copying files, DOCX/XLSX/PPTX preview, Tailwind and Framer Motion. Install on real devices and GitHub Pages deployment have not been tested.
