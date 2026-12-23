const SITE = 'https://sarimtariq23.github.io/sarimtariq.com/';
export const PROJECTS = [
  { name: 'PSX quantitative research', short: 'PSX research', text: 'Intraday tick data, liquidity, and cost-aware backtesting on the Pakistan Stock Exchange, fed by a collector I built myself.' },
  { name: 'Adaptive financial filters', short: 'Adaptive filters', text: 'Momentum treated as causal signal extraction: forecast strength traded off against risk and implementation cost, in place of an arbitrary lookback.' },
  { name: 'The Rasch model', short: 'The Rasch model', text: 'Measuring what we cannot directly observe. An article on how one logistic curve links a person\'s ability to an item\'s difficulty.', link: SITE + 'rasch-model.html', go: 'Read the article' },
  { name: 'Machine learning for finance', short: 'ML for finance', text: 'Features, validation, and model risk, with the discipline that noisy and shifting data demands.' },
  { name: 'Regression is a shadow', short: 'Regression is a shadow', text: 'An animated explainer that shows ordinary least squares as a projection: the fitted values are the shadow your data casts on the space of your features.' },
  { name: 'Linear algebra for quant finance', short: 'Linear algebra book', text: 'A book built from first principles, where even a Rubik\'s cube turns out to be a set of matrices.' },
];
export const cardHTML = (p, id = '') => `<h3 ${id && `id="${id}"`}>${p.name}</h3><p>${p.text}</p>` +
  (p.link ? `<a class="btn" href="${p.link}">${p.go} ↗</a>` : '<p class="status">In progress. Write-up to come.</p>');
