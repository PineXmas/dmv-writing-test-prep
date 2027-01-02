// The questions, topics and test formats that the build puts into the page.
import { t } from './text.js';

const D = JSON.parse(document.getElementById('bank').textContent);
export const Q = D.questions;
export const byId = new Map(Q.map(q => [q.id, q]));
export const NUMS = Q.filter(q => q.fact); // Số cần nhớ
export const FORMATS = D.testFormat; // Thi thử by age group
export const SOURCE_URLS = D.sourceUrls;
export const DMV_SOURCES = D.dmvSources; // the other sources are sets of the community
export const HANDBOOK = { ...D.handbook, year: (D.handbook.edition.match(/\d{4}/) || [''])[0] };

// handbook order, same as the numbers
export const topics = [...new Set([...Q].sort((a, b) => a.no - b.no).map(q => q.topic))];
export const topicName = key => t(`topics.${key}`);

export const right = (q, choice) => choice === q.answer;
export const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
