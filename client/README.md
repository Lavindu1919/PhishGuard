# PhishGuard client

The client is a React application served by Vite. Its registration form sends
`POST /api/auth/register`; during development, Vite proxies `/api` requests to
the server at `http://localhost:5000`.

## Run locally

1. Start the API from the `server` directory with `npm run dev`.
2. Start the client from this directory with `npm run dev`.
3. Open the local URL printed by Vite.

The API requires `MONGO_URI` and `JWT_SECRET` in the server environment. Set
`PORT` and `CLIENT_URL` there as needed.

## Netlify deployment

The hosted client uses Netlify Identity for registration and sign-in. New users
confirm their email before signing in. The dashboard and scanner use the hosted
API, and scan history is stored in Netlify Database under the signed-in account.
The local Express/MongoDB setup remains separate; its accounts, scans, and admin
tools are not shared with the hosted site.
