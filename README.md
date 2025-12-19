# 🏥 Nao Medical: AI Clinical Translator

A high-performance, mobile-optimized web application designed to bridge the language gap between healthcare providers and patients using real-time Generative AI.

---

## 🏗️ Technical Architecture

The application is built with a modern **Next.js 15+** stack, focusing on low latency and clinical accuracy.

| Component | Technology | Responsibility |
| --- | --- | --- |
| **Framework** | Next.js (App Router) | Server-side rendering and API route management. |
| **Transcription** | Web Speech API | Client-side, real-time voice-to-text processing. |
| **Intelligence** | OpenAI GPT-4o | Phonetic correction and medical translation. |
| **UI/UX** | Tailwind CSS v4 | Mobile-first, responsive medical dashboard design. |
| **Icons** | Lucide-React | Consistent, accessible clinical iconography. |

---

## 📂 Project Structure & Key Modules

* `📁 app/api/translate/route.ts`
**The Clinical Brain:** A secure server-side route that handles POST requests. It utilizes GPT-4o to perform "Medical Post-Processing," ensuring phonetic misspellings of medications (e.g., *"mef-form-in"*) are corrected to standard nomenclature (*"Metformin"*) before translation.
* `📁 app/page.tsx`
**The Interface:** A stateless React Client Component. It manages the dual-transcript display logic and switches between **Translation Mode** and **SOAP Note Summary Mode**.
* `📁 lib/hooks/useSpeech.ts`
**The Audio Lifecycle:** A custom React hook that abstracts the complexity of the browser's `SpeechRecognition` API, handling start/stop states and final transcript callbacks.
* `📁 app/globals.css`
**Visual Identity:** Contains custom Tailwind @theme extensions and CSS animations for the real-time recording "pulse" effects.

---

## 🤖 Generative AI Integration

This project was developed using a "Human-in-the-Loop" AI workflow to maximize speed and quality:

1. **Coding Assistant (Cursor/v0):** Used for rapid prototyping of the mobile-first layout and refactoring complex React hooks for the Web Speech API.
2. **Context-Aware Translation:** Unlike standard translators, the system prompt is engineered to handle **Medical Context**, maintaining professional clinical tone and prioritizing accuracy in dosage and symptoms.

---

## 🔒 Security, Privacy & HIPAA Compliance

Given the healthcare context, security was integrated into the architectural design:

* **Zero-Persistence (Stateless):** No patient data or transcripts are stored in any database or server-side logs. All data lives in volatile memory (React State) and is destroyed upon page refresh or session clearing.
* **Environment Protection:** OpenAI API keys are strictly server-side. No sensitive credentials are exposed to the client browser.
* **Explicit Data Control:** A "Clear Session" feature allows providers to wipe the interface immediately after a patient encounter, adhering to digital room-clearing protocols.