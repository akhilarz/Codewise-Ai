# CodeWise AI

A building-code research workspace with a searchable reference library, project notes and an AI assistant.

## Run locally

Install Node.js and run `npm install`, then `npm run dev`. Open the address printed by the server.

The local research guide works without an API key or paid service. It provides topic-based checklists and possible library matches, not generative AI answers. For optional live AI answers, create a Gemini API key in Google AI Studio and set `GEMINI_API_KEY` in a local `.env.local` file. Keep this file private.

## Deploy on Vercel

Import this repository as a Vite project. Add `GEMINI_API_KEY` to the project environment variables for the desired environment, then redeploy. The API functions in `api/` serve chat and PDF extraction. Never put the key in a variable prefixed with `VITE_`.

Without a key or when the provider fails, chat returns the local guide. Optional live AI uses `gemini-3.5-flash-lite` only. Select a Google project eligible for the free tier and leave billing disabled if you require zero API charges. Free-tier quotas and availability vary. Requests can fail when quota is exhausted. Google may use free-tier inputs and outputs to improve products, so avoid confidential material. Review the current [Gemini pricing and data terms](https://ai.google.dev/gemini-api/docs/pricing) before enabling it. Hosting and other connected services have their own limits and terms.

## Checks

Run `npm run lint` and `npm run build`. Live model responses require a configured key and available quota. Reference entries are research aids. Confirm requirements against the applicable adopted edition and jurisdiction.
