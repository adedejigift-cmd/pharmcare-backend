# PharmCare backend

Express and MongoDB API for PharmCare, a Nigerian pharmacy discovery and medicine-access platform.

## Local setup

Copy `.env.example` to `.env`, configure MongoDB, JWT, email and frontend origins, then run:

```sh
npm ci
npm run dev
```

Public APIs cover product browsing, medicine discovery, verified-pharmacy discovery and price comparison. Authenticated pharmacy APIs manage registration, inventory and batches. Admin APIs manage pharmacy verification and account status.

`AI_SERVICE_URL` connects the API to the separate PharmCare Python service. The browser never calls that internal service directly.
