# Quick Start User Guide

### 1. Language Selection
Use the dropdown in the header to select the **Target Language** (English, Spanish, or Hindi).

### 2. Capturing Patient Speech
- Tap the **"Record"** button inside the Patient Input box.
- Speak a medical concern (e.g., *"I have a sharp pain in my abdomen"*).
- Tap **"Stop"** to trigger the AI translation.

### 3. Medical Translation & Playback
- The blue card will display the AI-corrected translation.
- Tap the **Volume Icon** to hear the translation played back for the patient.

### 4. Clinical Summary Mode
- Toggle the **"Switch to Clinical Summary"** button to convert the transcript into a professional **SOAP Note** for your records.

### 5. Privacy
- Tap the **Trash Icon** in the header to instantly wipe the current session.

### 6. Prescription Drafts
- Open **Prescription drafts** to prepare a medication order using details determined by the licensed prescriber.
- Enter the patient's name and date of birth, medication, strength, route, directions, quantity, refills, and pharmacy. Duration is optional.
- Add the details to the temporary draft list and remove any draft with its **X** button.
- Drafts are held only in page memory; clearing the session or refreshing the page removes them.
- This tool does not recommend medications or doses, verify clinical appropriateness, or send an order to a pharmacy. Verify the patient and every prescription detail, then enter any final order in an authorized prescribing system.

### 7. AI Symptom Summary
- After patient speech has been translated, select **Generate clinician summary** to create a neutral summary, questions that may clarify missing details, and general prevention topics for clinician review.
- Review the summary with the patient; the model can make mistakes and does not provide diagnoses, medication, home remedies, treatment instructions, or triage recommendations.
- Prevention topics are discussion prompts, not instructions. The model limits them to relevant trigger or irritant exposure, hygiene education, or symptom tracking; a clinician decides whether any topic is appropriate.
- The patient's text is sent to the server's configured OpenAI service for processing. Use this feature only where that service is approved for the clinical data entered.
- The server requires an `OPENAI_API_KEY`; if it is not configured, symptom summaries are unavailable.