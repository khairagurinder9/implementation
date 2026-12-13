# Campus AV & Equipment Loans

A Next.js app for requesting, approving, checking out and returning campus equipment.

## Setup

1. Run `npm install`

2. Run `node setup.js` to create the SQLite database (`loans.db`) with test
   accounts, starting equipment and a few sample requests

3. Make sure the `.env` file exists in the project root with:

```
NEXTAUTH_SECRET=any-long-random-string
NEXTAUTH_URL=http://localhost:3000
```

4. Run `npm run dev` and go to http://localhost:3000

   (Or run `npm run build` then `npm run start` to see static generation and revalidation.)

## Test accounts

| Role        | Email                   | Password    |
| ----------- | ----------------------- | ----------- |
| Coordinator | coordinator@example.com | password123 |
| Depot Staff | depot@example.com       | password123 |

Requesters don't need an account.

## Pages

- `/equipment`: public equipment list (static generation, revalidates every 60 seconds)
- `/request`: public request form
- `/status` and `/status/[code]`: public status lookup by tracking code (sample codes: EQ-1001 to EQ-1004)
- `/login`: staff login
- `/coordinator`: approve or deny requests (Coordinator only)
- `/coordinator/settings`: turn the API on or off (Coordinator only)
- `/depot`: mark items picked up and returned (Depot Staff only)

## API (read only)

- `GET /api/equipment`: all equipment
- `GET /api/equipment/search?name=projector`: equipment whose name contains the search text

When the Coordinator disables the API, both endpoints return a 503 error.
