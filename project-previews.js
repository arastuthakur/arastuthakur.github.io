// Inputs are invented examples. These previews do not call the original applications.
const sampleVectors = [
  ['Ridge', [0.94, 0.18]],
  ['Cluster', [0.72, 0.71]],
  ['Edge', [0.16, 0.96]]
];

function rankVectors(query) {
  const [queryX, queryY] = query;
  return sampleVectors.map(([name, [x, y]]) => [
    name, (x * queryX + y * queryY) / (Math.hypot(x, y) * Math.hypot(queryX, queryY))
  ]).sort((a, b) => b[1] - a[1]).map(([name, score], index) => [
    `#${index + 1} ${name}`, `${score.toFixed(3)} cosine similarity`
  ]);
}

const sampleTests = [
  ['Token expiration', ['auth', 'token', 'session']],
  ['Session renewal', ['auth', 'session']],
  ['Cart total', ['cart', 'discount']],
  ['Discount rounding', ['cart', 'discount', 'tax']]
];

function matchSampleTests(changeTags) {
  return sampleTests.map(([name, tags]) => [name, tags.filter(tag => changeTags.includes(tag)).length])
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, score]) => [name, `${score} tag${score === 1 ? '' : 's'} matched`]);
}

function summarizeValues(values) {
  const observed = values.filter(Number.isFinite);
  const mean = observed.reduce((sum, value) => sum + value, 0) / observed.length;
  return [
    ['Input rows', values.length],
    ['Missing values', values.length - observed.length],
    ['Mean of observed values', mean.toFixed(2)]
  ];
}

function reconcileTrades(brokerQuantity, markedPrice) {
  const ledgerQuantity = 10;
  const entryPrice = 100;
  const matchedQuantity = Math.min(ledgerQuantity, brokerQuantity);
  return [
    ['Matched units', matchedQuantity],
    ['Unmatched units', ledgerQuantity - matchedQuantity],
    ['Sample unrealized PnL on matched units', `$${(matchedQuantity * (markedPrice - entryPrice)).toFixed(2)}`]
  ];
}

function previewPrice(demand, marketCeiling) {
  const basePrice = 100;
  const floor = 80;
  const rawPrice = basePrice * demand;
  return [
    ['Demand-adjusted price', `$${rawPrice.toFixed(2)}`],
    ['Floor and ceiling', `$${floor} to $${marketCeiling}`],
    ['Price after bounds', `$${Math.max(floor, Math.min(marketCeiling, rawPrice)).toFixed(2)}`]
  ];
}

function forwardXor(x, y) {
  const positive = Math.max(0, x - y);
  const negative = Math.max(0, y - x);
  return [
    ['Hidden unit 1 · ReLU(x − y)', positive],
    ['Hidden unit 2 · ReLU(y − x)', negative],
    ['Output · sum of hidden units', positive + negative]
  ];
}

function sampleRsi(prices) {
  const changes = prices.slice(1).map((price, index) => price - prices[index]);
  const gains = changes.reduce((sum, change) => sum + Math.max(0, change), 0);
  const losses = changes.reduce((sum, change) => sum + Math.max(0, -change), 0);
  return [
    ['Closes', prices.join(', ')],
    ['Gains and losses', `${gains} up / ${losses} down`],
    ['Simple four-period RSI', (100 * gains / (gains + losses)).toFixed(1)]
  ];
}

function oneQubitReport(amplitudes) {
  return amplitudes.map((amplitude, state) => [
    `Measure |${state}⟩`, `${(100 * amplitude ** 2).toFixed(0)}%`
  ]);
}

function bubblePass(input) {
  const result = [...input];
  let swaps = 0;
  for (let index = 0; index < result.length - 1; index++) {
    if (result[index] > result[index + 1]) {
      [result[index], result[index + 1]] = [result[index + 1], result[index]];
      swaps++;
    }
  }
  return [['Input', input.join(', ')], ['After one pass', result.join(', ')], ['Swaps', swaps]];
}

const projectPreviews = {
  dibidb: {
    action: 'Rank sample vectors',
    kind: 'Browser simulation',
    intro: 'Change the query vector to see exact cosine ranking on three sample vectors.',
    scenarios: [['Query near the x-axis', rankVectors([1, 0.1])], ['Diagonal query', rankVectors([1, 1])]]
  },
  'just-rust-it': {
    action: 'Inspect a Rust migration',
    kind: 'Illustrative walkthrough',
    intro: 'Inspect a dependency-ordered migration plan for two sample inputs.',
    scenarios: [
      ['Simple shared function', [['Dependency order', 'Translate math_utils.py before the command that imports it.'], ['Rust target', 'Move the helper into a Rust module and call it from the CLI.'], ['Validation', 'Run cargo check and compare input/output examples.']]],
      ['Dynamic import', [['Dependency order', 'The plugin is selected at runtime.'], ['Review required', 'Confirm the available plugins and replace dynamic discovery with an explicit registry if appropriate.'], ['Validation', 'Run the migrated plugin cases before claiming parity.']]]
    ]
  },
  'engineering-test-retrieval': {
    action: 'Match a change to tests',
    kind: 'Browser simulation',
    intro: 'Select a code change to rank example validation tests by tag overlap. The résumé describes embedding-based retrieval at Intel.',
    scenarios: [
      ['Token and session change', matchSampleTests(['token', 'session'])],
      ['Checkout discount and tax change', matchSampleTests(['cart', 'discount', 'tax'])]
    ]
  },
  aumbry: {
    action: 'Open a sample workspace',
    kind: 'Illustrative walkthrough',
    intro: 'See what a sample local workspace can hold.',
    scenarios: [
      ['Notes', [['Note', 'Weekend errands'], ['Checklist', 'Pick up groceries and confirm the workshop booking.'], ['Storage', 'Local vault']]],
      ['Transactions', [['Grocery · expense', '$28.50'], ['Workshop · expense', '$15.00'], ['Sample total', '$43.50']]]
    ]
  },
  'data-analysis': {
    action: 'Profile a sample dataset',
    kind: 'Browser simulation',
    intro: 'Select a tiny dataset to inspect the summary before running a model.',
    scenarios: [
      ['Delivery times · 14, 20, missing, 26', summarizeValues([14, 20, null, 26])],
      ['Orders · 5, missing, 11, 8', summarizeValues([5, null, 11, 8])]
    ]
  },
  'trade-reconciliation': {
    action: 'Reconcile sample trades',
    kind: 'Browser simulation',
    intro: 'Compare a ten-unit ledger position with a fictional broker record. Entry price is $100.',
    scenarios: [
      ['10 broker units · marked at $108', reconcileTrades(10, 108)],
      ['7 broker units · marked at $104', reconcileTrades(7, 104)]
    ]
  },
  'dynamic-pricing': {
    action: 'Compare pricing scenarios',
    kind: 'Browser simulation',
    intro: 'Try a toy pricing rule where a demand multiplier changes a $100 base price subject to floor and ceiling bounds.',
    scenarios: [
      ['Higher demand · 1.25×', previewPrice(1.25, 115)],
      ['Lower demand · 0.72×', previewPrice(0.72, 105)]
    ]
  },
  'neural-network-c': {
    action: 'Run a tiny forward pass',
    kind: 'Browser simulation',
    intro: 'Inspect the hidden units of a two-input XOR example with fixed weights.',
    scenarios: [['Inputs (1, 0)', forwardXor(1, 0)], ['Inputs (1, 1)', forwardXor(1, 1)]]
  },
  'market-dashboard': {
    action: 'Compare sample indicators',
    kind: 'Browser simulation',
    intro: 'Choose a synthetic price series to calculate a simple four-period RSI.',
    scenarios: [
      ['Rising with a pullback', sampleRsi([100, 104, 102, 106, 110])],
      ['Falling with a bounce', sampleRsi([110, 106, 108, 104, 100])]
    ]
  },
  'auto-blogger': {
    action: 'Preview an editorial run',
    kind: 'Illustrative walkthrough',
    intro: 'Inspect a sample editorial pipeline with a publishing gate.',
    scenarios: [
      ['All source checks pass', [['Draft', 'A short guide to image embeddings.'], ['Review', 'Source links and examples are ready for editorial review.'], ['Next action', 'Queue the approved draft for publishing.']]],
      ['A claim lacks a source', [['Draft', 'An article claims a measured speedup.'], ['Review', 'The benchmark does not contain the cited figure.'], ['Next action', 'Hold publishing and request evidence.']]]
    ]
  },
  'quantum-simulator': {
    action: 'Apply a sample qubit gate',
    kind: 'Browser simulation',
    intro: 'Start in |0⟩ and compare measurement probabilities after applying one basic gate.',
    scenarios: [['Pauli X', oneQubitReport([0, 1])], ['Hadamard', oneQubitReport([Math.SQRT1_2, Math.SQRT1_2])]]
  },
  'multi-agent-debate': {
    action: 'Compare agent arguments',
    kind: 'Illustrative walkthrough',
    intro: 'Read scripted arguments and see how changing a constraint changes the recommendation.',
    scenarios: [
      ['A tiny search collection', [['Proposer', 'Use an approximate index.'], ['Reviewer', 'Exact search is simple and gives a recall baseline for a small collection.'], ['Decision', 'Start with exact search and benchmark it.']]],
      ['A larger collection with a latency target', [['Proposer', 'Benchmark an approximate index.'], ['Reviewer', 'Measure recall against exact neighbors on the same queries.'], ['Decision', 'Adopt the index only if it meets both targets.']]]
    ]
  },
  'auto-ml-coder': {
    action: 'Walk through a repair loop',
    kind: 'Illustrative walkthrough',
    intro: 'Inspect how execution feedback can trigger another iteration of a sample training script.',
    scenarios: [
      ['Missing feature column', [['Run feedback', 'KeyError: income'], ['Suggested revision', 'Validate feature names against the loaded schema.'], ['Next check', 'Rerun on a small train/validation split.']]],
      ['Training run completes', [['Run feedback', 'Training and validation finish.'], ['Suggested revision', 'Record the seed and evaluation metric.'], ['Next check', 'Confirm the split and compare with a baseline.']]]
    ]
  },
  'dsa-visualizer': {
    action: 'Step through a sort pass',
    kind: 'Browser simulation',
    intro: 'Run one pass of bubble sort and compare the resulting list and swap count.',
    scenarios: [['Unsorted list', bubblePass([4, 1, 3, 2])], ['Nearly sorted list', bubblePass([1, 3, 2, 4])]]
  },
  'paper-analyzer': {
    action: 'Inspect sample extraction',
    kind: 'Illustrative walkthrough',
    intro: 'Compare sample structured outputs for two fictional research excerpts.',
    scenarios: [
      ['Equation excerpt', [['Input', 'Return equals ending price divided by starting price minus one.'], ['Structured expression', 'return = end_price / start_price - 1'], ['Review', 'Confirm that prices are adjusted consistently.']]],
      ['Results table', [['Input', 'Strategy A · twelve observations · mean 0.8%.'], ['Structured fields', 'strategy=A; observations=12; mean=0.008'], ['Review', 'Confirm the time period and return units.']]]
    ]
  }
};

const previewDialog = document.getElementById('project-preview');
const previewTitle = document.getElementById('preview-title');
const previewKind = document.getElementById('preview-kind');
const previewIntro = document.getElementById('preview-intro');
const previewSelect = document.getElementById('preview-scenario');
const previewResult = document.getElementById('preview-result');
let selectedPreview;

function showScenario() {
  const [, rows] = selectedPreview.scenarios[previewSelect.selectedIndex];
  previewResult.replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    row.append(term, detail);
    return row;
  }));
}

previewSelect.addEventListener('change', showScenario);

Object.entries(projectPreviews).forEach(([id, preview]) => {
  const card = document.getElementById(id);
  if (!card) return;

  const container = card.querySelector('.project-showcase-content') || card;
  const action = document.createElement('button');
  action.type = 'button';
  action.className = 'project-preview-action';
  action.setAttribute('aria-haspopup', 'dialog');
  action.textContent = preview.action;
  container.insertBefore(action, container.querySelector('.project-source-links'));

  action.addEventListener('click', () => {
    selectedPreview = preview;
    previewTitle.textContent = preview.action;
    previewKind.textContent = preview.kind;
    previewIntro.textContent = preview.intro;
    previewSelect.replaceChildren(...preview.scenarios.map(([label]) => new Option(label)));
    showScenario();
    previewDialog.showModal();
  });
});
