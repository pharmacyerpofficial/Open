# Ludo Battle

A lightweight local-multiplayer Ludo game built with plain HTML, CSS, and JavaScript. Vite is used only as the development server and production build tool; the game itself has no runtime framework dependency.

## Requirements
- Node.js and npm
- Git (for cloning and pulling updates)

## Run on Android with Termux

```sh
pkg update
pkg install nodejs git
git clone https://github.com/pharmacyerpofficial/Open.git
cd Open
npm install
npm run dev -- --host 0.0.0.0
```

Open the local address printed by Vite in Chrome. Usually it is `http://localhost:5173`. Keep Termux open while playing.

For later updates:

```sh
cd ~/Open
git pull origin main
npm install
npm run dev -- --host 0.0.0.0
```

## Production build

```sh
npm run build
npm run preview
```

The game supports 2, 3, or 4 local players on one device.
