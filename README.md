# ai-agent-client (KingsLanding AI)

A local, browser-based AI agent client built with Next.js that connects to a backend AI/agent service in Fast API. The app (KingsLanding) supports multiple modes (general, coding, research), session-based chat history, and file upload so the agent can read and answer questions about uploaded documents.

This README describes how to run and configure the project, where key pieces live, and how to connect it to a compatible backend API.

Contributors
- Eugene Kuria Maina

Key features
- Chat UI with history and multi-session support
- Three AI modes: general, coding, research
- File upload to provide context to the agent
- Lightweight Next.js + React frontend (client-heavy components)
- Uses Sonner for toasts and Lucide for icons

Tech stack
- Next.js 16 (app router)
- React 19
- TypeScript
- Tailwind CSS
- Axios for HTTP requests
- sonner (toasts), lucide-react (icons), uuid
- Yarn berry

Repository layout
- app/ - Next.js app directory (layout.tsx, page.tsx, globals.css)
- components/ - UI components (layout, sidebar, navbar, etc.)
- context/ - React context for application layout and session state (Applayout)
- services/ - API client utilities (services/AIagent.ts)
- public/ - static files and manifest.json
- AGENTS.md, CLAUDE.md - repo guidance and notes

Getting started

Requirements
- Node.js (recommended LTS >= 18)
- A running backend AI/agent server (defaults in code point to http://localhost:8000)
- A local running LLM no cloud costs or API cots e.g: Ollama, Qwen

Install dependencies

Using yarn (recommended if you use the included yarn.lock):

```bash
yarn install
```

Or with npm:

```bash
npm install
```

Development server

Start the Next.js development server:

```bash
# with yarn
yarn dev

# or with npm
npm run dev
```

Open http://localhost:3000 in your browser.

Build and run production

```bash
# build
yarn/npm run build

# start
yarn/npm start
```

Configuration and environment

- .env.local is used for client-accessible environment variables. Example in this repo:

  KINGSLANDING_API_KEY=""

- The frontend expects a backend API to be available. By default the frontend service client (services/AIagent.ts) is configured with:
  - BASE = /api/kingslanding (a Next.js route handler in app/api/kingslanding/[...path]/route.ts that forwards to the backend)
  - The route handler adds the API key on the server from KINGSLANDING_API_KEY in .env.local (must match the backend API_KEY), so the key never reaches the browser. KINGSLANDING_API_URL sets the backend URL (default http://localhost:8000).

  Adjust these values as appropriate for your deployment:
  - Either update services/AIagent.ts to point to your backend base URL and API key, or expose a server-side route that proxies requests with the required key.

Important files
- services/AIagent.ts — client wrappers for the agent backend (fetchAIResponse, getAIHistory, getSessions, uploadFile, startNewChat). Update BASE & API_KEY here if needed.
- app/page.tsx — main chat UI and client-side logic (message rendering, file staging/upload, send flow).
- context/Applayout.tsx — provides mode and sessionId to the app via React context.
- components/layout — Navbar, Sidebar, AppShell and layout wrapper which compose the application UI.
- public/manifest.json — PWA manifest metadata for the app.

How it works (overview)
- The UI maintains a session id and mode (general/coding/research). The Sidebar lists recent sessions (from backend/ redis summary) and allows creating a new session (UUID generated client-side).
- When sending a message, if a file is staged the client first uploads the file to the backend (POST /files/upload) then sends the user's question to the chat endpoint (POST /api/agent/chat) with session_id and mode.
- Chat history is loaded from GET /api/agent/chat-history?session_id=...&mode=...
- Clearing a chat calls DELETE /api/agent/history?session_id=...&mode=...

Backend API expectations
- The frontend assumes the following endpoints exist on the backend (adjust services/AIagent.ts if your backend differs):
  - POST /api/agent/chat — accepts { question, mode } and returns { message }
  - GET /api/agent/chat-history — returns an array of messages for the session
  - DELETE /api/agent/history — clears history for a session
  - GET /api/agent/summary — returns session summaries
  - POST /files/upload — accepts multipart/form-data (file) and associates it with a session
- The x-api-key header is added on the server by the route handler (services/kingslandingProxy.server.ts); the browser never sees the key. Only the backend routes listed in that class are forwarded.

Tips
- To change the backend target, edit services/AIagent.ts and update BASE to your backend URL.
- To change the API key header value used by the client, update API_KEY in services/AIagent.ts or use server-side proxying so keys are not exposed in client bundles.
- The client contains a default limit for input length (4000 chars) to avoid very large payloads.

Contributing
- Contributions are welcome. Open issues or submit pull requests.

License
- See the LICENSE file in this repository.

Contact / Author
- Eugene Kuria Maina


