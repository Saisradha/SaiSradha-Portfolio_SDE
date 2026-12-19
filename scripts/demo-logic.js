import { clamp } from './shared.js';

// Illustrative decision rule only. It has no connection to field hardware.
export function irrigation(moisture, temperature, humidity) {
  const threshold = Math.round(clamp(36 + (temperature - 24) * .65 - (humidity - 50) * .25, 18, 58));
  return { threshold, on: moisture < threshold };
}

// Money is kept in integer paise. A remainder is assigned in participant order.
export function splitExpense(amount, payer, members, selected) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(amount)) throw Error('Enter a rupee amount with up to two decimal places.');
  const [rupees, fraction = ''] = amount.split('.');
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(paise) || paise < 1 || paise > 100000000) throw Error('Enter an amount from ₹0.01 to ₹10,00,000.');
  if (!members.includes(payer)) throw Error('Select who paid.');
  const participants = members.filter(name => selected.includes(name));
  if (!participants.length) throw Error('Select at least one person to share the expense.');
  const share = Math.floor(paise / participants.length);
  const remainder = paise % participants.length;
  return members.map(name => {
    const index = participants.indexOf(name);
    const owes = index < 0 ? 0 : share + (index < remainder ? 1 : 0);
    return { name, share: owes, balance: (name === payer ? paise : 0) - owes };
  });
}

export const questions = [
  { area: 'Data structures', prompt: 'Which data structure processes items in the order they arrive?', options: ['Stack', 'Queue', 'Heap', 'Set'], correct: 1,
    reason: 'A queue follows first in, first out. The oldest item is removed first.' },
  { area: 'SQL', prompt: 'Which SQL clause filters groups after aggregation?', options: ['WHERE', 'ORDER BY', 'HAVING', 'LIMIT'], correct: 2,
    reason: 'HAVING filters grouped results. WHERE filters rows before grouping.' },
  { area: 'JavaScript', prompt: 'What does [2, 4, 6].map(n => n / 2) return?', options: ['[1, 2, 3]', '6', '[2, 4, 6]', 'undefined'], correct: 0,
    reason: 'map returns a new array with the result of the callback for each item.' },
];

export const workflow = [
  ['User Prompt', 'messageSquareText', 'Describe the problem, the people using the product and the constraints the solution must meet.'],
  ['Project Manager', 'clipboardCheck', 'Turn the brief into a backlog with a scope, priorities and acceptance criteria.'],
  ['Architect', 'network', 'Define the system boundaries, data model and contracts between components.'],
  ['Developer', 'codeXml', 'Translate the plan into changes to the application, including tests and implementation notes.'],
  ['QA Engineer', 'shieldCheck', 'Compare behaviour with the acceptance criteria and send reproducible problems back for a fix.'],
  ['Deployment', 'cloud', 'Prepare a release bundle and a deployment checklist for review. This walkthrough publishes nothing.'],
];
