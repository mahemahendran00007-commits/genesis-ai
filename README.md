# Genesis AI — starter 0.1

A small phone-friendly web app with a Cloudflare Worker backend and OpenAI Responses API.

## What this first version does
- Chat interface that works on Android browsers.
- Keeps the last 20 chat messages in the browser's local storage.
- Sends requests through a server-side Worker (the API key is not placed in the webpage).
- Includes project-planning and self-review prompts.

## What it does NOT do yet
It does not execute code, control your phone, access your accounts, run in the background, or modify itself. Those require separately designed tools, permissions, testing and approval gates.

## Deploy from a phone
1. Create a Cloudflare account and open Workers & Pages.
2. Create a Worker named `genesis-ai`.
3. Easiest reliable deployment is through a GitHub repository connected to Cloudflare Workers Builds. Upload this project to a GitHub repository, then connect that repository in Cloudflare.
4. Set the build/deploy command to `npx wrangler deploy` and the root directory to the repository root.
5. In the Worker settings, add a secret named `OPENAI_API_KEY` containing your API key. Never put the key in `public/index.html`, GitHub, chat messages or screenshots.
6. Optionally add a text environment variable `AI_MODEL` if you want to select another model available to your API account.
7. Deploy and open the `*.workers.dev` URL on your Android phone.

If using the Cloudflare dashboard editor instead of GitHub, create the Worker and paste `src/worker.js` into its editor, then upload/serve `public/index.html` using the dashboard's static assets workflow. The GitHub-connected route is generally easier to maintain.

## Costs
Cloudflare Workers has a free tier with limits. Model API calls are billed separately by the model provider; ChatGPT subscriptions do not automatically include API usage. Start with a small API budget and set provider spending limits/alerts where available.

## Security
- Do not share API keys or passwords.
- Keep the Worker secret server-side.
- Do not add shell access, unrestricted browser control, email sending, purchases or production deployment until authentication, logging, approval gates and rollback are implemented.
- Browser local storage is not encrypted and is only a prototype memory store. Do not put sensitive personal data in it.
