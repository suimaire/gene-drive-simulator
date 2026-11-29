import { PARENT_D_FREQUENCY, priceGeneration } from '../model/price';
import priceMarkup from './price.html?raw';
import './price.css';

const presets = [
  { label: '멘델성 유전', t: 50 },
  { label: '전달 편향이 있으나 빈도 감소', t: 70 },
  { label: '두 효과의 상쇄', t: 75 },
  { label: '전달 편향으로 빈도 증가', t: 90 },
] as const;

const percent = (value: number) => (value * 100).toFixed(2) + '%';
const points = (value: number) => {
  const magnitude = (Math.abs(value) * 100).toFixed(2);
  const sign = magnitude === '0.00' ? '' : value < 0 ? '−' : '+';
  return sign + magnitude + '%p';
};

function interpret(selection: number, transmission: number, change: number): string {
  if (selection === 0 && transmission === 0) return '선택 효과와 전달 효과가 모두 0이므로 D 빈도가 그대로 유지됩니다.';
  if (Math.abs(change) < 1e-12) return '선택에 의한 감소와 전달 편향에 의한 증가가 정확히 상쇄되어 D 빈도가 유지됩니다.';
  if (selection === 0) return '부모들의 번식 기여가 같고, 전달 편향으로 자손의 D 빈도가 증가합니다.';
  if (transmission === 0) return '선택 효과로 D 빈도가 감소하고, 전달 효과는 0입니다.';
  return change < 0
    ? '전달 편향이 있어도 선택에 의한 감소량이 더 커서 자손의 D 빈도가 낮아집니다.'
    : '전달 편향에 의한 증가량이 선택에 의한 감소량보다 커서 자손의 D 빈도가 높아집니다.';
}

export function mountPriceLab(root: HTMLElement): void {
  root.innerHTML = priceMarkup;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const wSlider = get<HTMLInputElement>('#price-w');
  const tSlider = get<HTMLInputElement>('#price-t');
  const chart = get('.price-waterfall');
  const columns = [...chart.querySelectorAll<HTMLElement>('.price-column')];
  const presetGroup = get('.price-presets');

  function render(): void {
    const w = Number(wSlider.value);
    const t = Number(tSlider.value) / 100;
    const r = priceGeneration(w, t);
    get('#price-w-value').textContent = w.toFixed(2);
    get('#price-t-value').textContent = tSlider.value + '%';
    tSlider.setAttribute('aria-valuetext', tSlider.value + '%');
    get('#price-mean').textContent = r.meanFitness.toFixed(2);
    get('#price-cost').textContent = (1 - w).toFixed(2);
    get('#price-parent').textContent = 'D ' + percent(PARENT_D_FREQUENCY);
    get('#price-child').textContent = 'D ' + percent(r.offspring);
    get('#price-child-bar').style.width = percent(r.offspring);
    get('#price-selection').textContent = points(r.selection);
    get('#price-transmission').textContent = points(r.transmissionEffect);
    get('#price-change').textContent = points(r.change);
    get('#price-after-selection').textContent = percent(r.afterSelection);
    get('#price-final-frequency').textContent = percent(r.offspring);
    const interpretation = interpret(r.selection, r.transmissionEffect, r.change);
    get('#price-interpretation').textContent = interpretation;

    const steps = [
      [0, PARENT_D_FREQUENCY], [PARENT_D_FREQUENCY, r.afterSelection],
      [r.afterSelection, r.offspring], [0, r.offspring],
    ];
    steps.forEach(([start, end], i) => {
      const column = columns[i];
      // The shared axis spans 0 to 50%. A zero-length step retains a visible tick.
      column.style.setProperty('--base', (200 * Math.min(start, end)) + '%');
      column.style.setProperty('--length', (200 * Math.abs(end - start)) + '%');
      column.style.setProperty('--end', (200 * end) + '%');
    });
    chart.setAttribute('aria-label', `부모 ${percent(PARENT_D_FREQUENCY)}, 선택 효과 ${points(r.selection)}, 전달 효과 ${points(r.transmissionEffect)}, 자손 ${percent(r.offspring)}`);
    presetButtons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(w === 0.5 && Number(tSlider.value) === presets[i].t));
    });
  }

  function applyCondition(t: number): void {
    wSlider.value = '0.50';
    tSlider.value = String(t);
    render();
  }
  const presetButtons = presets.map(preset => {
    const button = document.createElement('button');
    button.type = 'button';
    const name = document.createElement('span');
    name.textContent = preset.label;
    const value = document.createElement('small');
    value.textContent = `t = ${preset.t}%`;
    button.append(name, value);
    button.addEventListener('click', () => applyCondition(preset.t));
    presetGroup.append(button);
    return button;
  });
  wSlider.addEventListener('input', render);
  tSlider.addEventListener('input', render);
  get('.price-reset').addEventListener('click', () => applyCondition(70));
  render();
}
