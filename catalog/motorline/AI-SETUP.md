# MOTORLINE AI backend

The static MOTORLINE page is hosted on GitHub Pages. GitHub Pages cannot run a private server-side API key, so the assistant backend is a Cloudflare Worker.

## 1. Create the Worker

1. Open Cloudflare Dashboard → Workers & Pages → Create → Worker.
2. Name it `motorline-ai`.
3. Deploy a starter Worker, then open Edit code.
4. Replace its code with `worker.js` from this folder and deploy.

## 2. Add the API key as a secret

In the Worker → Settings → Variables and Secrets:
- Add secret `OPENAI_API_KEY` with your OpenAI API key.
- Optionally add variable `OPENAI_MODEL`. Default: `gpt-6.3-astra` (change to a model enabled for your API project).
- Never put the API key into `index.html`, GitHub, or a browser setting.

## 3. Connect the front end

Copy the deployed Worker URL (for example `https://motorline-ai.<your-subdomain>.workers.dev`).
In `index.html`, set:
`const MOTORLINE_AI_ENDPOINT = "https://YOUR-WORKER-URL.workers.dev";`

Commit and wait for GitHub Pages to redeploy. The page will then use the real model. If the endpoint is empty, the built-in local intake flow remains available.

## Privacy and safety

- The Worker sends only the recent chat transcript and the intake fields to the OpenAI API.
- API key remains on the server as a Worker secret.
- The Worker has basic per-IP throttling and accepts requests only from this GitHub Pages origin.
- Do not send payment-card details or other sensitive information in chat.
- The assistant gives preliminary guidance only; it must not claim to diagnose a car remotely or confirm a booking. A real CRM/calendar integration is a separate step.
