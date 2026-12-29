// The person's own language: the one they chose last (docs/BEHAVIOR.md, Languages).
import { FIRST_LANGUAGE, OURS, SAVED } from './config.js';
import { namesOnPhone, readText } from './storage.js';

// live: the languages there are. Null for someone new. Anything saved but no language: they used the app before it had
// a second one, so they stay in Vietnamese.
export const savedLanguage = live => {
  const own = readText(SAVED.language);
  if (live.includes(own)) return own;
  return namesOnPhone(OURS).some(k => k !== SAVED.language) ? FIRST_LANGUAGE : null;
};
