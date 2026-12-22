"use client";
import React, { useRef, useState } from 'react';
import { Mic, Volume2, ShieldCheck, Languages, RefreshCcw, FileText, Trash2, Square, Pill, Plus, X } from 'lucide-react';
import { useSpeech } from '@/lib/hooks/useSpeech';

interface PrescriptionDraft {
  id: string;
  patientName: string;
  dateOfBirth: string;
  medication: string;
  strength: string;
  route: string;
  directions: string;
  duration: string;
  quantity: string;
  refills: string;
  pharmacy: string;
}

interface SymptomSummary {
  summary: string;
  followUpQuestions: string[];
  preventionTopics: string[];
}

function isSymptomSummary(value: unknown): value is SymptomSummary {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('summary' in value) ||
    !('followUpQuestions' in value) ||
    !('preventionTopics' in value)
  ) {
    return false;
  }

  return (
    typeof value.summary === 'string' &&
    Array.isArray(value.followUpQuestions) &&
    value.followUpQuestions.every((question: unknown) => typeof question === 'string') &&
    Array.isArray(value.preventionTopics) &&
    value.preventionTopics.every((topic: unknown) => typeof topic === 'string')
  );
}

const emptyPrescription: Omit<PrescriptionDraft, 'id'> = {
  patientName: '',
  dateOfBirth: '',
  medication: '',
  strength: '',
  route: '',
  directions: '',
  duration: '',
  quantity: '',
  refills: '0',
  pharmacy: '',
};

export default function MedicalApp() {
  const [data, setData] = useState({ original: '', translation: '' });
  const [targetLang, setTargetLang] = useState('English');
  const [isLoading, setIsLoading] = useState(false);
  const [isSummaryMode, setIsSummaryMode] = useState(false);
  const [activeView, setActiveView] = useState<'translate' | 'prescribe'>('translate');
  const [prescriptionForm, setPrescriptionForm] = useState(emptyPrescription);
  const [prescriptions, setPrescriptions] = useState<PrescriptionDraft[]>([]);
  const [symptomSummary, setSymptomSummary] = useState<SymptomSummary | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const summaryRequestRef = useRef<AbortController | null>(null);

  const handleTranslate = async (text: string) => {
    if (!text) return;
    summaryRequestRef.current?.abort();
    summaryRequestRef.current = null;
    setIsGeneratingSummary(false);
    setSymptomSummary(null);
    setSummaryError('');
    setIsLoading(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLang, mode: isSummaryMode ? 'summary' : 'translate' }),
      });
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error("Pipeline Failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const { isListening, transcript, toggleListening } = useSpeech(handleTranslate);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const clearSession = () => {
    summaryRequestRef.current?.abort();
    summaryRequestRef.current = null;
    setData({ original: '', translation: '' });
    setIsSummaryMode(false);
    setPrescriptionForm(emptyPrescription);
    setPrescriptions([]);
    setSymptomSummary(null);
    setIsGeneratingSummary(false);
    setSummaryError('');
  };

  const addPrescription = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPrescriptions((current) => [...current, { ...prescriptionForm, id: crypto.randomUUID() }]);
    setPrescriptionForm(emptyPrescription);
  };

  const generateSymptomSummary = async () => {
    if (!data.original.trim()) return;

    summaryRequestRef.current?.abort();
    const controller = new AbortController();
    summaryRequestRef.current = controller;
    setIsGeneratingSummary(true);
    setSummaryError('');
    setSymptomSummary(null);
    try {
      const response = await fetch('/api/symptom-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: data.original, targetLang }),
        signal: controller.signal,
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const errorMessage =
          typeof result === 'object' &&
          result !== null &&
          'error' in result &&
          typeof result.error === 'string'
            ? result.error
            : 'Unable to generate a symptom summary.';
        setSummaryError(errorMessage);
        return;
      }
      if (!isSymptomSummary(result)) {
        setSummaryError('The AI service returned an invalid summary. Please try again.');
        return;
      }
      setSymptomSummary(result);
    } catch {
      if (!controller.signal.aborted) {
        setSummaryError('Unable to generate a symptom summary right now.');
      }
    } finally {
      if (summaryRequestRef.current === controller) {
        summaryRequestRef.current = null;
        setIsGeneratingSummary(false);
      }
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto bg-slate-50 border-x border-slate-200 shadow-2xl relative overflow-hidden">

      {/* Header */}
      <header className="shrink-0 p-5 bg-white border-b flex justify-between items-center z-20">
        <div className="flex items-center gap-2 text-blue-600 font-bold tracking-tight">
          <ShieldCheck size={22} fill="currentColor" className="text-blue-100" />
          <span className="text-lg uppercase tracking-tighter italic">NAO MEDICAL</span>
        </div>
        <button onClick={clearSession} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
          <Trash2 size={20} />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-6">
        <nav className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-200 p-1" aria-label="Clinical tools">
          <button
            type="button"
            onClick={() => setActiveView('translate')}
            aria-current={activeView === 'translate' ? 'page' : undefined}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition-colors ${activeView === 'translate' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <Languages size={17} /> Translation
          </button>
          <button
            type="button"
            onClick={() => setActiveView('prescribe')}
            aria-current={activeView === 'prescribe' ? 'page' : undefined}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition-colors ${activeView === 'prescribe' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <Pill size={17} /> Prescription drafts
          </button>
        </nav>

        {activeView === 'translate' ? (
          <>
        {/* Patient Section with Integrated Mic */}
        <div className="space-y-2">
          <div className="flex justify-between items-center px-2">
            <span className="text-[13px] font-bold text-slate-400 uppercase tracking-widest">Patient Input</span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border">
              <Languages size={24} className="text-slate-500" />
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-transparent text-[15px] font-bold outline-none cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
          </div>

          {/* The "Text Box" with Mic integrated */}
          <div className="bg-white rounded-[2rem] p-2 border-2 border-slate-200 shadow-sm focus-within:border-blue-500 transition-all flex flex-col min-h-[160px]">
            <div className="flex-1 p-4">
              <p className={`text-lg leading-relaxed ${!transcript && !data.original ? 'text-slate-300 italic' : 'text-slate-800'}`}>
                {isListening ? transcript : (data.original || "Talk to the patient...")}
              </p>
            </div>

            {/* Action Bar inside the box */}
            <div className="flex justify-end p-2">
              <button
                onClick={toggleListening}
                className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white hover:bg-blue-700'
                  } shadow-lg`}
              >
                {isListening ? <Square size={16} fill="white" /> : <Mic size={18} />}
                <span className="text-sm font-bold uppercase tracking-tight">
                  {isListening ? "Listening..." : "Record"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Translation Output Card */}
        <div className={`rounded-[2rem] p-6 shadow-xl text-white relative transition-all min-h-[180px] flex flex-col ${isSummaryMode ? 'bg-indigo-700' : 'bg-blue-600'}`}>
          <div className="flex justify-between items-center mb-4 text-white/70">
            <button
              onClick={() => setIsSummaryMode(!isSummaryMode)}
              className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full hover:bg-white/20"
            >
              <FileText size={12} /> {isSummaryMode ? 'Summary Mode' : 'Translate Mode'}
            </button>
            {isLoading && <RefreshCcw size={14} className="animate-spin text-white" />}
          </div>

          <p className="flex-1 text-xl font-medium leading-snug">
            {isLoading ? "Consulting AI..." : (data.translation || "Translation will appear here.")}
          </p>

          {data.translation && !isSummaryMode && (
            <button onClick={() => speak(data.translation)} className="mt-4 w-fit self-end p-3 bg-white/20 hover:bg-white/30 rounded-full border border-white/20 transition-all">
              <Volume2 size={20} />
            </button>
          )}
        </div>

        <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="symptom-summary-title">
          <div>
            <h2 id="symptom-summary-title" className="font-bold text-slate-900">AI symptom summary and prevention topics</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Creates a neutral symptom summary, questions to clarify missing details, and general prevention topics for
              clinician review. It does not provide diagnoses, medication, remedies, treatment, or triage recommendations.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Patient text is sent to the server&apos;s configured OpenAI service for processing. Use only where that
              service is approved for the clinical data you enter.
            </p>
          </div>
          <button
            type="button"
            onClick={generateSymptomSummary}
            disabled={!data.original.trim() || isGeneratingSummary || isLoading || isListening}
            className="w-full rounded-xl bg-indigo-700 px-4 py-3 font-bold text-white transition-colors hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isGeneratingSummary ? 'Preparing summary...' : 'Generate clinician summary'}
          </button>
          {summaryError && <p className="text-sm text-red-700" role="alert">{summaryError}</p>}
          {symptomSummary && (
            <div className="space-y-3 rounded-2xl bg-indigo-50 p-4 text-slate-800" aria-live="polite">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-indigo-900">Reported symptoms</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{symptomSummary.summary}</p>
              </div>
              {symptomSummary.followUpQuestions.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-indigo-900">Questions to clarify</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                    {symptomSummary.followUpQuestions.map((question, index) => <li key={`${index}-${question}`}>{question}</li>)}
                  </ul>
                </div>
              )}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-indigo-900">Prevention topics to discuss</h3>
                {symptomSummary.preventionTopics.length > 0 ? (
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                    {symptomSummary.preventionTopics.map((topic, index) => <li key={`${index}-${topic}`}>{topic}</li>)}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-slate-600">No clearly relevant general prevention topic was identified.</p>
                )}
              </div>
              <p className="border-t border-indigo-200 pt-2 text-xs leading-relaxed text-slate-600">
                AI-generated draft for clinician review. Confirm the summary and answers with the patient, and decide
                whether a prevention topic is appropriate. These are discussion topics, not instructions or treatment advice.
              </p>
            </div>
          )}
        </section>

        <div className="flex items-center justify-center gap-2 text-slate-400 py-4">
          <ShieldCheck size={14} />
          <span className="text-[10px] font-medium uppercase tracking-widest">No prescription orders are sent from this app</span>
        </div>
          </>
        ) : (
          <section className="space-y-5" aria-labelledby="prescription-title">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">Clinician-entered details</p>
              <h1 id="prescription-title" className="mt-1 text-2xl font-bold text-slate-900">Prescription drafts</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Enter the medication and instructions you have independently determined. This tool does not recommend
                medications or doses and does not send prescriptions to a pharmacy.
              </p>
            </div>

            <form onSubmit={addPrescription} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold text-slate-800">Patient and prescription</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Patient name
                  <input
                    required
                    autoComplete="name"
                    value={prescriptionForm.patientName}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, patientName: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Date of birth
                  <input
                    required
                    type="date"
                    value={prescriptionForm.dateOfBirth}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, dateOfBirth: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Medication
                  <input
                    required
                    value={prescriptionForm.medication}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, medication: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Strength
                  <input
                    required
                    placeholder="As determined by prescriber"
                    value={prescriptionForm.strength}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, strength: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Route
                  <input
                    required
                    placeholder="e.g. oral, topical"
                    value={prescriptionForm.route}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, route: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Duration <span className="font-normal text-slate-400">(optional)</span>
                  <input
                    placeholder="As determined by prescriber"
                    value={prescriptionForm.duration}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, duration: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700 sm:col-span-2">
                  Directions
                  <textarea
                    required
                    rows={2}
                    placeholder="Enter the complete directions for use"
                    value={prescriptionForm.directions}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, directions: event.target.value })}
                    className="w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Quantity
                  <input
                    required
                    value={prescriptionForm.quantity}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, quantity: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  Refills
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={prescriptionForm.refills}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, refills: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700 sm:col-span-2">
                  Pharmacy
                  <input
                    required
                    value={prescriptionForm.pharmacy}
                    onChange={(event) => setPrescriptionForm({ ...prescriptionForm, pharmacy: event.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 font-bold text-white transition-colors hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <Plus size={18} /> Add to draft
              </button>
            </form>

            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950" role="note">
              <strong>Draft only.</strong> Verify patient identity, allergies, medication, strength, route, directions,
              quantity, refills, and pharmacy. Review and enter any final order in your authorized prescribing system.
              Drafts stay in this page&apos;s temporary state and are cleared when you clear the session or refresh.
            </div>

            <div className="space-y-3">
              <h2 className="font-bold text-slate-800">Draft list ({prescriptions.length})</h2>
              {prescriptions.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500">
                  No prescription drafts yet.
                </p>
              ) : prescriptions.map((prescription) => (
                <article key={prescription.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-bold text-slate-900">{prescription.medication} · {prescription.strength}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {prescription.patientName} · DOB {prescription.dateOfBirth}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrescriptions((current) => current.filter((item) => item.id !== prescription.id))}
                      aria-label={`Remove ${prescription.medication} draft`}
                      className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div><dt className="font-semibold text-slate-500">Route</dt><dd className="break-words text-slate-800">{prescription.route}</dd></div>
                    <div><dt className="font-semibold text-slate-500">Duration</dt><dd className="break-words text-slate-800">{prescription.duration || 'Not specified'}</dd></div>
                    <div className="col-span-2"><dt className="font-semibold text-slate-500">Directions</dt><dd className="break-words text-slate-800">{prescription.directions}</dd></div>
                    <div><dt className="font-semibold text-slate-500">Quantity</dt><dd className="break-words text-slate-800">{prescription.quantity}</dd></div>
                    <div><dt className="font-semibold text-slate-500">Refills</dt><dd className="text-slate-800">{prescription.refills}</dd></div>
                    <div className="col-span-2"><dt className="font-semibold text-slate-500">Pharmacy</dt><dd className="break-words text-slate-800">{prescription.pharmacy}</dd></div>
                  </dl>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}