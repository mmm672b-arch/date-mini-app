# Romantic Telegram Mini App (iPhone-friendly)

React + TypeScript + Vite starter implementing the three agreed screens:
1. Finger-scratch fogged glass invite; Yes button advances; No button dodges.
2. Multi-select date ideas with a glowing Continue button after selection.
3. Date 18.12.2026 and a heart burst ending with the custom phrase.

## Run locally

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

To launch as a Telegram Mini App, deploy the built `dist` folder to an HTTPS host, then set the Web App URL in BotFather for your bot. The Telegram WebApp script is included and initializes/expands the viewport on launch.
