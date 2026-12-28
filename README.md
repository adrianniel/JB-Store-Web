# JB STORE Web

The web app of the internal inventory and sales record system for **JB STORE**, a mini grocery with hardware supplies.

It is for the owner and the cashier only. It keeps internal sales records; it is not a point-of-sale system and prints no customer receipts.

> **Status:** starting point. The code comes from an earlier system of the same developer and still shows that system's name, pictures and texts. The JB STORE requirements and design come next.

## Tech stack

React 19, TypeScript, Vite 7, React Router 7. The API lives in a separate private repository.

## Run it

Needs Node.js 22 or newer and the API running on port 3002.

```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:5174
```

| Command | What it does |
|---|---|
| `npm run build` | Type check and production build into `dist/` |
| `npm run lint` | ESLint |

More steps: [Running locally](docs/RUNNING_LOCALLY.md).

## License

See [LICENSE](LICENSE).
