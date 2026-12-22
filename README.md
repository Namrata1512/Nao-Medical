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
* `📁 app/api/symptom-summary/route.ts`
**Clinician Review Aid:** Uses GPT-4o to create a neutral symptom summary, clarifying questions, and up to three general prevention topics to consider discussing. It does not provide diagnoses, medication, home remedies, treatment instructions, or triage recommendations.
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

## 🔒 Security, Privacy & Clinical Use

Given the healthcare context, patient data handling needs to be considered before using the application:

* **AI processing:** Symptom text submitted for summaries is sent to the server's configured OpenAI service. Use this feature only when that service and account are approved for the clinical data being entered; review the applicable data-handling terms.
* **Session state:** Prescription drafts, transcripts, and generated summaries are held in browser memory and cleared on refresh or when the session is cleared. This describes app behavior and does not guarantee how an external AI service handles submitted data.
* **Environment protection:** The OpenAI API key is read on the server and is not exposed to the client.
* **Compliance:** This application does not establish HIPAA compliance or replace an approved clinical record or prescribing system.