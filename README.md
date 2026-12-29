# Todo app

A todo app with lists and a record of what you finished. You can use it without
an account, or sign up to keep your tasks on a server.

The client is React, built with Vite. The server is Express with MongoDB.

## What it does

- Group tasks into lists such as work or shopping. Tasks without a list go to the
  Inbox, and deleting a list moves its tasks there.
- Add, edit, move, complete and delete tasks.
- Filter by all, active or completed, and clear the completed ones.
- See open and completed counts for each list.
- See how many tasks you finished on each of the last 14 days, and your current
  streak of days with at least one.
- Guest mode keeps everything in your browser's localStorage.
- Accounts keep everything on the server. If a save fails, the app says so and
  lets you retry.
- Light and dark themes, following your system setting until you pick one.

## Run it

You need Node 22.12 or newer.

Guest mode needs only the client:

```
cd client
npm install
npm run dev
```

Open http://localhost:3000 and choose "Use without an account".

For accounts, start the API in a second terminal. This version uses a temporary
in-memory database, so there is nothing to install and nothing is kept after you
stop it:

```
cd server
npm install
npm run dev:memory
```

The first run downloads a MongoDB binary. Windows Application Control can block
that binary; if it does, use a MongoDB you have installed or a hosted one.

To keep data, copy `server/.env.example` to `server/.env`, fill it in and run
`npm start`.

## Settings

Server, in `server/.env`:

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string. Required. |
| `TOKEN_SECRET` | Long random string that signs login tokens. Required. |
| `ORIGIN` | Address of the client. Needed when the client and API are on different origins. |
| `PORT` | Defaults to 5000. |

Client, in `client/.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Address of the API. Defaults to http://localhost:5000. |

`npm run build` writes the client to `client/build`.

## Tests

Run `npm test` in `client` and in `server`. The server tests use a real MongoDB
started in memory. GitHub Actions runs both on every pull request.

## API

Everything under `/api/todos` and `/api/save-todos` needs an
`Authorization: Bearer <token>` header.

| Request | Does |
| --- | --- |
| `POST /auth/signup` | Creates a user from `firstname`, `lastname`, `email`, `password`. |
| `POST /auth/login` | Returns `authToken`, valid for 8 hours. |
| `GET /auth/verify` | Returns the user in the token. |
| `GET /api/todos` | Returns `todos`, `lists` and `completionLog`. |
| `PUT /api/save-todos` | Replaces them. `lists` and `completionLog` are optional. |

## What changed in version 2

New: lists, per-list statistics, the progress view, guest mode, clear completed,
keyboard and screen reader support, and tests.

Fixed:

- Any signed-in user could read another user's tasks by changing the id in the
  URL.
- Tasks with the same text were toggled, edited and deleted together.
- Blank tasks could be added.
- A signup request with a missing password never got a response.
- The save request returned the list as it was before saving, and quick changes
  could reach the server out of order.
- An expired login made saving fail without any message.
- Adding and editing tasks was not possible with a keyboard.

Changes to know about when upgrading a deployment:

- `GET /api/:userid/todos` is now `GET /api/todos`. Deploy the client and server
  together.
- The client moved from Create React App to Vite. `REACT_APP_API_URL` still
  works, the output folder is still `build`, and the dev server still uses port
  3000.
- Invalid or expired tokens now get a 401 instead of a redirect.
- The server needs Node 22.12 or newer.
- Existing accounts and tasks keep working. Old tasks appear in the Inbox, and
  the progress view counts only what you finish from now on.

## Limits

- Saving replaces the whole set of tasks, so if two devices edit at once, the
  last save wins.
- Guest tasks are not moved into an account when you sign up.
- There is no password reset and no limit on login attempts.

## License

[MIT](LICENSE)
