# Snippet

A JavaScript practice workbench with a Monaco editor, an isolated browser runner, an inline console, and private cloud saves.

## Start the app

```sh
npm install
npm run dev
```

Without Supabase credentials the app opens in a preview session. It does not store edits locally or in the cloud, and displays a reminder so unsaved work is clear.

## Connect private cloud saving

1. Create a Supabase project.
2. In the SQL editor, run [`supabase/schema.sql`](supabase/schema.sql). It creates the snippets table and restricts each signed-in user to their own rows with Row Level Security.
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key from the Supabase project Connect dialog.
4. Restart the Vite dev server and create your account in the app.

The browser only uses the publishable key. Never put a Supabase secret or service-role key in `.env.local` or browser code.

## Current scope

- Single-file JavaScript snippets
- Create, rename, search, export, and delete
- Console output, returned value, and runtime errors
- 650 ms cloud autosave after edits
- Each run gets a fresh sandboxed iframe; execution is stopped after five seconds

Revision history, automated test cases, and React mode are not included in this first pass.
