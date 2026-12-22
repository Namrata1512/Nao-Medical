import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isSupportedLanguage,
  isSymptomSummary,
  limitSymptomSummary,
} from '../lib/symptomSummary.mjs';

test('accepts supported languages only', () => {
  assert.equal(isSupportedLanguage('English'), true);
  assert.equal(isSupportedLanguage('Hindi'), true);
  assert.equal(isSupportedLanguage('French'), false);
  assert.equal(isSupportedLanguage(null), false);
});

test('validates symptom summaries and permits empty lists', () => {
  assert.equal(
    isSymptomSummary({
      summary: 'A mild cough for two days.',
      followUpQuestions: [],
      preventionTopics: [],
    }),
    true,
  );
});

test('rejects malformed summaries and non-string list entries', () => {
  const invalidSummaries = [
    null,
    [],
    { summary: 'Cough', preventionTopics: [] },
    { summary: 'Cough', followUpQuestions: 'How long?', preventionTopics: [] },
    { summary: 'Cough', followUpQuestions: [1], preventionTopics: [] },
    { summary: 'Cough', followUpQuestions: [], preventionTopics: [null] },
  ];

  for (const summary of invalidSummaries) {
    assert.equal(isSymptomSummary(summary), false);
  }
});

test('limits model output to five questions and three prevention topics', () => {
  const questions = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'];
  const topics = ['T1', 'T2', 'T3', 'T4'];

  assert.deepEqual(
    limitSymptomSummary({
      summary: 'Reported symptoms.',
      followUpQuestions: questions,
      preventionTopics: topics,
    }),
    {
      summary: 'Reported symptoms.',
      followUpQuestions: questions.slice(0, 5),
      preventionTopics: topics.slice(0, 3),
    },
  );
});
