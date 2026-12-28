// Saved data between versions: docs/BEHAVIOR.md, Save formats. All of a user's data is one save with one format number;
// its parts (stats, quiz, setup, result) are stored apart, so each carries the number and is converted on its own.
// Never change a released step. A new form = FORMAT + 1, one new step, a row in the table, a sample save in the tests.
export const FORMAT = 2;

// The topic names that format 1 saved. The one place in the code with Vietnamese.
const OLD_TOPICS = {
  'Đèn & biển báo': 'signs',
  'Vạch kẻ & làn đường': 'lanes',
  'Quyền ưu tiên': 'rightOfWay',
  'Tốc độ': 'speed',
  'Quan sát & khoảng cách': 'scanning',
  'Xa lộ, vượt & rẽ': 'freeway',
  'Đỗ xe': 'parking',
  'Đèn xe & còi': 'lights',
  'Thời tiết & khẩn cấp': 'weather',
  'Chia sẻ đường': 'sharing',
  'An toàn & điện thoại': 'safety',
  'Giấy phép & DMV': 'license',
  'Rượu & ma túy': 'alcohol',
  'Bảo hiểm & va chạm': 'insurance',
};
// "Chủ đề: Tốc độ, Đỗ xe · 20 câu · …" gives ['speed', 'parking'], all topics give []. A name may hold a comma, so
// names are searched for.
const topicsIn = info => {
  const line = String(info || '')
    .split(' · ')
    .find(x => x.startsWith('Chủ đề: '));
  if (!line) return undefined;
  return Object.keys(OLD_TOPICS)
    .filter(name => line.includes(name))
    .sort((a, b) => line.indexOf(a) - line.indexOf(b))
    .map(name => OLD_TOPICS[name]);
};

// 1 (up to 1.27.3) to 2 (from 1.28.0): no Vietnamese in it any more, and the number itself.
const from1to2 = ({ stats, quiz, setup, result }) => {
  const test = ({ label, info, ...rest }) => {
    const topics = topicsIn(info);
    return { ...rest, ...(topics && { topics }), format: 2 };
  };
  return {
    ...(stats && { stats: { ...stats, format: 2 } }),
    ...(quiz && { quiz: test(quiz) }),
    ...(setup && {
      setup: {
        ...setup,
        ...(Array.isArray(setup.c?.topics) && {
          c: { ...setup.c, topics: setup.c.topics.map(name => OLD_TOPICS[name] ?? name) },
        }),
        format: 2,
      },
    }),
    ...(result && { result: test(result) }),
  };
};
const STEPS = { 1: from1to2 };

const formatOf = data => (Number.isInteger(data?.format) && data.format > 0 ? data.format : 1);
export const isNewer = data => formatOf(data) > FORMAT;
// One part of the save in the newest format, or null when it can't be used: not a save, or from a newer version.
export const toNewest = (part, data) => {
  if (!data || typeof data !== 'object' || Array.isArray(data) || isNewer(data)) return null;
  let save = { [part]: data };
  for (let f = formatOf(data); f < FORMAT; f++) save = STEPS[f](save);
  return save[part];
};
