const initial = [5, 2, 4, 1, 3];

export function insertionTrace(input) {
  const values = [...input];
  const frames = [];
  const record = (message, focus = -1, sorted = 0, picked = null) => {
    frames.push({values: [...values], message, focus, sorted, picked});
  };
  record('The first value starts the sorted section.', 0, Math.min(1, values.length));
  for (let index = 1; index < values.length; index++) {
    const picked = values[index];
    let hole = index;
    values[hole] = null;
    record(`Pick up ${picked} and compare it with the values to its left.`, hole, index, picked);
    while (hole > 0 && values[hole - 1] > picked) {
      const larger = values[hole - 1];
      values[hole] = larger;
      hole--;
      values[hole] = null;
      record(`Shift ${larger} right because it’s greater than ${picked}.`, hole, hole, picked);
    }
    values[hole] = picked;
    record(`Insert ${picked}. The first ${index + 1} values are now sorted.`, hole, index + 1);
  }
  record('The array is sorted from smallest to largest.', -1, values.length);
  return frames;
}

export function renderSortPreview() {
  return `<section class="wrap landing-sort" id="visualizer" aria-labelledby="visualizer-title">
    <div>
      <h2 id="visualizer-title">See insertion sort in action</h2>
      <p>Step through an array as each value moves into its place.</p>
    </div>
    <div class="landing-sort-demo">
      <ol class="sort-values" aria-label="Current array" data-sort-values></ol>
      <p class="sort-message" data-sort-message role="status" aria-atomic="true"></p>
      <div class="sort-actions">
        <button class="button secondary" type="button" data-sort-reset>Reset</button>
        <span data-sort-count></span>
        <button class="button" type="button" data-sort-next>Next step</button>
      </div>
    </div>
  </section>`;
}

export function attachSortPreview(root) {
  const frames = insertionTrace(initial);
  const cells = root.querySelector('[data-sort-values]');
  const message = root.querySelector('[data-sort-message]');
  const count = root.querySelector('[data-sort-count]');
  const next = root.querySelector('[data-sort-next]');
  const reset = root.querySelector('[data-sort-reset]');
  let step = 0;
  const render = () => {
    const { values, focus, message: description, sorted, picked } = frames[step];
    cells.innerHTML = values.map((value, index) =>
      `<li class="${index === focus ? 'is-current' : index < sorted ? 'is-sorted' : ''}"${index === focus ? ' aria-current="step"' : ''}>${
        value ?? '<span aria-label="Empty slot">–</span>'
      }</li>`).join('');
    message.textContent = picked === null ? description : `${description} Holding ${picked}.`;
    count.textContent = `Step ${step + 1} of ${frames.length}`;
    reset.disabled = step === 0;
    next.textContent = step === frames.length - 1 ? 'Start over' : 'Next step';
  };
  next.onclick = () => {
    step = (step + 1) % frames.length;
    render();
  };
  reset.onclick = () => {
    step = 0;
    render();
    next.focus();
  };
  render();
}
