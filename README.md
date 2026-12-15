# GG Pool dashboard

GG Pool is a Chia farming pool. Farmers contribute storage space and share the pool's XCH rewards when any member finds a block. This web dashboard lets farmers check harvester health, see their share of each reward, and track payouts to their wallets.

The [GG Pool backend](https://github.com/christomorrow/ggpool_processors) validates contributions, calculates rewards, and sends payouts. The dashboard reads those results through the pool's HTTP API.

## Explore the pool

The home page shows **netspace** (estimated farming capacity) for GG Pool and the Chia network as a whole. It also shows how many farmers are online, the estimated time to win a block, weekly and monthly luck, and recent blocks.

- Open **Statistics** to see how the pool's netspace and block count change over time.
- Browse the **Leaderboard** to compare farmers by points and open their public farm pages.
- Select **Join Pool** for instructions on connecting through the Chia client.

## Check a farm

Search for a farm's **launcher ID** in the header or open `/farmer/<launcher_id>`. The public dashboard shows estimated farm size, points, the farm's share of the pool, and paid and unpaid XCH.

| Tab | What to look for |
| --- | --- |
| Harvesters | Check which machines are online. Select a harvester to inspect valid, pending, and invalid partials over time. |
| Rewards | See the farm's percentage of each pool reward, the fee charged, and the XCH earned. |
| Blocks | Find the blocks this farm won for the pool. |
| Payouts | Check the amount and status of payments to the farm. |
| Fees | See how rank, tenure, and promotional discounts affect the farm's fee. |

**Why can a farm have rewards but no blocks?** Farmers submit proofs of space called *partials*. Valid partials earn points based on difficulty. GG Pool divides each reward according to each farm's share of recent points, so a farm can earn XCH when another farmer finds the block.

Sign in to name harvesters, enable Discord alerts for offline harvesters, or download your payout history as a CSV file.

## Run locally

Use Node.js 14.x with npm 6 for this Angular 12 project. From the repository root, install the locked dependencies and start the development server.

```sh
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The [API client](src/app/@core/service/ggpool-api.service.ts) requests data from `http://localhost:8080/api/` during development. Use `localhost` for both services so browser sessions work.

Choose one data source to run in a second terminal.

- For **full functionality**, run the [GG Pool API server](https://github.com/christomorrow/ggpool_processors) with a configured MySQL database.
- For **sample data**, use the [Flask mock](app.py). It serves example responses for pool, network, leaderboard, and farmer data. Some fields are missing, so charts may be incomplete. Sign-in and CSV downloads require the full API.

To start the mock, activate a Python virtual environment and run these commands from the repository root.

```sh
python -m pip install Flask
python -m flask --app app run --port 8080
```

## Build for production

`npm run build:prod` writes the Angular app and gzip-compressed assets to `dist/`. Serve the app at the site root, route `/api/` requests to the backend, and return `index.html` for dashboard routes such as `/farmer/<launcher_id>`.

The UI uses TypeScript, Nebular, and ECharts. It started from [ngx-admin](https://github.com/akveo/ngx-admin) under the [MIT license](LICENSE).
