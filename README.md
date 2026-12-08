# NEURAL://ROOT

An AI and machine learning portfolio built with Next.js, TypeScript, and Tailwind CSS. Motion and GSAP handle entrance, hover, and scroll effects. Three.js and Recharts load when their sections approach the viewport. Project cards use the Magic UI Magic Card.

## Run locally

Use Node.js 22. From the project root, start the Next.js app.

```powershell
npm ci
npm run dev
```

Open http://localhost:3000.

The assistant runs in the Next.js route at `/api/portfolio`. It searches `data/portfolio.json` using TF-IDF and cosine similarity and can show matching source excerpts immediately. To enable generated answers with Gemini, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`. The default model is `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` to choose a different model.

```powershell
npm run typecheck
npm run build
```

## Deploy to Vercel

1. Import the repository root into Vercel as a Next.js project. The portfolio and the assistant API deploy together.
2. To enable generated answers, add `GEMINI_API_KEY` under the project's Environment Variables in Vercel. Use the same server-side variable name.
3. Deploy the project. The résumé is served from `public/Vikas_Resume.pdf`.

[Vercel deployment environments](https://vercel.com/docs/deployments/environments) · [Magic UI Magic Card](https://magicui.design/docs/components/magic-card)
