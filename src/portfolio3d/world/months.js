// Length of each job in months. The tower gets one floor per month and the page
// prints the same number, so both read it from here.
const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const number = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};

export const monthName = (n) => `${NAMES[n % 12]} ${Math.floor(n / 12)}`;
export const monthShort = (n) => `${NAMES[n % 12].slice(0, 3)} ${Math.floor(n / 12)}`;

// Oldest job first. The current month counts as a floor that is still being built.
export function careerSpans(experience, today = new Date()) {
  const current = today.getFullYear() * 12 + today.getMonth();
  const spans = [...experience].reverse().map((job) => {
    const start = number(job.from);
    const end = job.to ? number(job.to) : Math.max(current, start) + 1;
    return { start, end, months: Math.max(1, end - start) };
  });
  return { spans, current, first: spans[0].start, total: spans.reduce((s, j) => s + j.months, 0) };
}
