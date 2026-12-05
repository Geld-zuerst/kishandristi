# KisanDrishti AI — किसानदृष्टि AI

> **See the problem. Understand the crop. Save the harvest.**
>
> An offline-first, mobile-first Progressive Web App (PWA) crop-health assistant for farmers across Bihar.

## Features
- **Hindi by Default + Full English Switch**: Built for rural smartphone users and farmers across all 38 districts of Bihar.
- **Offline-First PWA**: Service Worker (`vite-plugin-pwa` / Workbox) caches the app shell, knowledge pack, and local AI assets so the app reopens and runs in airplane mode.
- **Genuine On-Device AI Inference**: Uses `onnxruntime-web` (WASM) with a verified 4.8 MB FP16 MobileNetV2 PlantVillage ONNX model (`public/models/plant_disease_fp16.onnx`). Photos stay on the device during core crop assessment.
- **Honest Scope & Safety Guardrails**:
  - Image quality gate (resolution, brightness, blur, foliage presence) before inference.
  - Conservative low-confidence & unsupported-crop states (e.g. Paddy, Wheat, and Other Bihar crops are honestly marked as outside the local model's coverage rather than faking predictions).
  - Never invents pesticide names, chemical dosages, or spraying schedules.
  - Clearly distinguishes **Local AI Model Prediction**, **Farmer-Reported Symptoms**, **Confidence Estimate**, **Alternative Explanations**, and **District KVK / Kisan Call Centre (1800-180-1551)** referral.
- **IndexedDB Local Reports**: Saves assessment history locally on the device so farmers can reopen or delete reports offline.
- **Optional Online Gemini Second Opinion**: Consent-based, online-only second opinion via secure serverless endpoints (`/api/second-opinion`, `/api/follow-up`). API credentials never appear in frontend code.

## Local Development

```bash
npm install
npm run dev
```

To enable the optional online Gemini second opinion locally, copy `.env.example` to `.env` and set `GEMINI_API_KEY`:

```bash
cp .env.example .env
# Edit .env and add GEMINI_API_KEY=...
```

## Production Build & Local Preview

```bash
npm run build
npm start
```

## Deploying to Vercel

This repository is pre-configured for **Vercel** via `vercel.json` and `/api/*.js` Serverless Functions:

1. Push this repository to GitHub (or deploy directly with `vercel`).
2. Vercel auto-detects `framework: "vite"`, runs `npm run build` (`prebuild` copies the required ONNX Runtime WASM files into `public/ort/`), and outputs `dist/`.
3. *(Optional)* In **Vercel Project Settings -> Environment Variables**, add:
   - `GEMINI_API_KEY` — enables the optional online Gemini second opinion and follow-up chat.
   - `GEMINI_MODEL` — optional override (defaults to `gemini-2.5-flash`).
4. Never prefix `GEMINI_API_KEY` with `VITE_`; it stays strictly server-side inside `/api/second-opinion.js` and `/api/follow-up.js`.

## Model Attribution & Scope
- Quantized ONNX model: `onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX` (derived from `linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification` / `google/mobilenet_v2_1.0_224`, PlantVillage 38 classes).
- Supported Bihar crops in local AI: **Maize (Corn)**, **Potato**, **Tomato**, **Bell Pepper**, and **Squash** (Powdery Mildew only).
- Decision-support tool only — always verify with your local **Krishi Vigyan Kendra (KVK)** or **Kisan Call Centre (1800-180-1551)**.
