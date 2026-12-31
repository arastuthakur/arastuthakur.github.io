const waferDemo = document.getElementById('wafer-demo');

if (waferDemo) {
  const queries = {
    cluster: { name: 'A · Punctate cluster', vector: [0.22, 0.26] },
    streak: { name: 'B · Linear streak', vector: [0.7, 0.25] },
    edge: { name: 'C · Edge texture', vector: [0.52, 0.75] }
  };
  // These coordinates are synthetic examples for explaining nearest-neighbor search.
  const archive = [
    { id: 'D-12', vector: [0.18, 0.24] },
    { id: 'D-18', vector: [0.29, 0.24] },
    { id: 'D-24', vector: [0.25, 0.38] },
    { id: 'D-31', vector: [0.74, 0.26] },
    { id: 'D-46', vector: [0.64, 0.28] },
    { id: 'D-52', vector: [0.72, 0.15] },
    { id: 'D-63', vector: [0.48, 0.76] },
    { id: 'D-75', vector: [0.58, 0.7] },
    { id: 'D-83', vector: [0.55, 0.88] }
  ];
  const buttons = waferDemo.querySelectorAll('[data-wafer-query]');
  const queryName = waferDemo.querySelector('#wafer-query-name');
  const matchList = waferDemo.querySelector('#wafer-matches');

  function selectSample(selected) {
    const query = queries[selected.dataset.waferQuery];
    const [x, y] = query.vector;
    const matches = archive.map(({ id, vector: [sampleX, sampleY] }) => ({
      id,
      distance: Math.hypot(sampleX - x, sampleY - y)
    })).sort((first, second) => first.distance - second.distance).slice(0, 3);

    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    queryName.textContent = query.name;
    matchList.replaceChildren(...matches.map(({ id, distance }) => {
      const item = document.createElement('li');
      const value = document.createElement('span');
      const screenReaderLabel = document.createElement('span');
      screenReaderLabel.className = 'sr-only';
      screenReaderLabel.textContent = ' distance ';
      value.textContent = distance.toFixed(2);
      value.prepend(screenReaderLabel);
      item.append(id, value);
      return item;
    }));
  }

  buttons.forEach(button => button.addEventListener('click', () => selectSample(button)));
  selectSample(buttons[0]);
}

const mriComparison = document.getElementById('mri-comparison');

if (mriComparison) {
  const noise = mriComparison.querySelector('canvas');
  const context = noise.getContext('2d');
  const divider = mriComparison.querySelector('.mri-divider');
  const controls = mriComparison.querySelector('.mri-control');
  const range = controls.querySelector('input');

  if (context) {
    const texture = context.createImageData(noise.width, noise.height);
    let seed = 1109;
    for (let offset = 0; offset < texture.data.length; offset += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const shade = seed >>> 31 ? 255 : 0;
      texture.data[offset] = shade;
      texture.data[offset + 1] = shade;
      texture.data[offset + 2] = shade;
      texture.data[offset + 3] = (seed >>> 24) & 95;
    }
    context.putImageData(texture, 0, 0);

    function updateComparison() {
      mriComparison.style.setProperty('--mri-split', `${100 - Number(range.value)}%`);
      range.setAttribute('aria-valuetext', `${range.value}% clean image`);
    }

    range.addEventListener('input', updateComparison);
    updateComparison();
    noise.hidden = divider.hidden = controls.hidden = false;
  }
}

const impactDemo = document.getElementById('skilly-impact');

if (impactDemo) {
  const files = Array.from(impactDemo.querySelectorAll('[data-impact-file]'));
  const result = impactDemo.querySelector('#dependency-result');
  const formatter = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });

  function selectFile(selected, index) {
    const affected = files.slice(0, index).reverse().map(file => file.dataset.impactFile);
    files.forEach((file, position) => {
      file.setAttribute('aria-pressed', String(file === selected));
      file.classList.toggle('dependency-affected', position < index);
    });
    result.textContent = affected.length
      ? `Changing ${selected.dataset.impactFile} can affect ${formatter.format(affected)}.`
      : `No other file depends on ${selected.dataset.impactFile} in this example.`;
  }

  impactDemo.querySelector('#dependency-label').textContent = 'Select a file to see what depends on it';
  files.forEach((file, index) => {
    file.disabled = false;
    file.addEventListener('click', () => selectFile(file, index));
  });
  selectFile(files.at(-1), files.length - 1);
}
