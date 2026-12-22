const supportedLanguages = ['English', 'Spanish', 'Hindi'];

/**
 * @param {unknown} value
 * @returns {value is 'English' | 'Spanish' | 'Hindi'}
 */
export function isSupportedLanguage(value) {
  return typeof value === 'string' && supportedLanguages.includes(value);
}

/**
 * @param {unknown} value
 * @returns {value is { summary: string, followUpQuestions: string[], preventionTopics: string[] }}
 */
export function isSymptomSummary(value) {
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
    value.followUpQuestions.every((question) => typeof question === 'string') &&
    Array.isArray(value.preventionTopics) &&
    value.preventionTopics.every((topic) => typeof topic === 'string')
  );
}

/**
 * @param {{ summary: string, followUpQuestions: string[], preventionTopics: string[] }} summary
 */
export function limitSymptomSummary(summary) {
  return {
    summary: summary.summary,
    followUpQuestions: summary.followUpQuestions.slice(0, 5),
    preventionTopics: summary.preventionTopics.slice(0, 3),
  };
}
