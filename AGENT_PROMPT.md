You are helping me deploy a static web app. The project folder is already complete, there is no build step.

Goal: push it to a new GitHub repo and deploy it on Vercel at https://quickinvoice.vercel.app

Steps:
1. In the project folder (contains index.html, sw.js, manifest.webmanifest, icons, vercel.json), run `git init`, commit everything, and create a GitHub repo called `quickinvoice` (use `gh repo create quickinvoice --private --source=. --push`, or guide me through the GitHub website if `gh` is not installed).
2. Deploy on Vercel: either import the GitHub repo at vercel.com/new, or run `npx vercel --prod`.
   - Project name: `quickinvoice`
   - Framework preset: Other
   - Build command: leave empty
   - Output directory: leave empty or `.`
3. Confirm the production URL. If `quickinvoice.vercel.app` is taken, tell me and suggest alternatives (for example `quickinvoice-ng`, `quick-invoice-app`) and rename the project in Vercel settings.
4. Verify on the live URL: the app loads, `/manifest.webmanifest` returns JSON, `/sw.js` loads, and the browser shows an install/add-to-home-screen option.
5. Do NOT modify index.html unless something is broken. Do not add a framework or build tooling.

Notes: Vercel's free Hobby plan is non-commercial only. Tell me if I need to switch plans.
