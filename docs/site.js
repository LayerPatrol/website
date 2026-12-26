for (const input of document.querySelectorAll('[name=scarf]')) {
  const apply = () => { if (input.checked) document.documentElement.dataset.scarf = input.value; };
  input.addEventListener('change', apply); apply();
}
// ORDERING: the only part to replace when a payment provider is chosen.
const form = document.querySelector('form');
form.addEventListener('submit', event => {
  event.preventDefault();
  const error = form.querySelector('.error'), result = form.querySelector('.result');
  const lines = [...form.querySelectorAll('[data-product]')].filter(i => +i.value > 0).map(i => `${i.value} × ${i.dataset.product}`);
  error.textContent = lines.length ? '' : form.dataset.none;
  result.hidden = !lines.length;
  if (!lines.length) return;
  for (const i of form.querySelectorAll('[data-label]')) if (i.value.trim()) lines.push(`${i.dataset.label}: ${i.value.trim()}`);
  const body = lines.join('\n');
  result.querySelector('pre').textContent = body;
  result.focus();
  const { email, subject } = form.dataset;
  if (email) location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
});
