# Application Health Monitor

A service that checks websites and APIs every minute, records response times, logs downtime as incidents, and shows live status on a dashboard.

## Screenshots

![Dashboard](docs/dashboard.png)
![Incidents](docs/incidents.png)
![Add monitor](docs/add-monitor.png)

## Features

- Add a URL to monitor; it is checked straight away and then on a schedule
- Live dashboard that refreshes every 10 seconds
- UP / DOWN status, last response time and 24-hour uptime per service
- Response-time chart for each service (gaps show downtime)
- Automatic incident log: an incident opens when a service goes down and closes when it recovers, with duration and reason
- Detects HTTP errors, connection failures and timeouts (8 seconds)
- Clear message on the dashboard if the API cannot be reached

## How incident detection works

Each check compares the new result with the service's previous state:

| Previous state | New result | Action |
| --- | --- | --- |
| UP | DOWN | Open a new incident |
| DOWN | DOWN | Nothing (the incident stays open, no duplicates) |
| DOWN | UP | Close the open incident and record the end time |

## Tech stack

Angular, Chart.js, Node.js, Express, MySQL, node-cron

## How to run

1. Clone the repo
2. Create the database: run `backend/schema.sql` in MySQL
3. Copy `backend/.env.example` to `backend/.env` and fill in your values
4. 4. Back-end: `cd backend`, `npm install`, `npm run dev` (runs on port 3001)
5. Front-end, in a second terminal: `cd frontend`, `npm install`, `ng serve`
6. Open http://localhost:4200

Tip: monitor `http://localhost:3001/api/demo/flaky` to watch incidents open and close by themselves. It is down for 2 minutes, then up for 2 minutes, repeating.

## API

| Method and path | What it does |
| --- | --- |
| GET /api/monitors | List monitors with latest response time and 24-hour uptime |
| POST /api/monitors | Add a monitor (name, url) |
| DELETE /api/monitors/:id | Remove a monitor and its history |
| GET /api/monitors/:id/checks | Last 50 checks (used by the chart) |
| GET /api/incidents | All incidents with duration |

## What I learned

Tracking service health across recurring node-cron runs requires state-transition logic rather than reacting to each check in isolation: an incident should only open on a UP to DOWN transition and close on a DOWN to UP transition, while consecutive DOWN checks stay idempotent so duplicate incidents are not created every minute. Handling 8-second timeouts, HTTP failures, and connection errors explicitly also keeps scheduled checks from hanging or crashing the worker loop, allowing the Angular dashboard and backend API to stay resilient when a target or endpoint fails.
