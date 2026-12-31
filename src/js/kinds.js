// "Loại câu hỏi": the kinds that Câu hỏi and Tự tạo đề filter by, in the order of their buttons, and the one place that
// says which questions fit. The keys are also the names in the saved settings (docs/BEHAVIOR.md, Save formats).
import { Q } from './questions.js';
import { isWeak, summary } from './stats.js';

export const KINDS = [
  { key: 'img', name: 'bank.withPicture', has: q => q.img },
  { key: 'common', name: 'bank.common', has: q => q.hot },
  { key: 'nums', name: 'bank.withNumber', has: q => q.fact },
  { key: 'weak', name: 'level.weak', has: isWeak },
  { key: 'dmv', name: 'bank.dmvSample', has: q => q.official },
  { key: 'situation', name: 'bank.situation', has: q => q.situation },
];

// No topic chosen means every topic; every chosen kind must fit.
export const questionsFor = (topics, kinds) => {
  const chosen = KINDS.filter(k => kinds.includes(k.key));
  return Q.filter(q => (!topics.length || topics.includes(q.topic)) && chosen.every(k => k.has(q)));
};

// "Hay sai" needs a wrong answer first.
export const nothingMissed = () => !summary().w;
