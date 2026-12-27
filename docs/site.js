// ORDERING: the only part to replace when a payment provider is chosen.
const form = document.querySelector('form');
const items = [...form.querySelectorAll('[data-item]')];
const money = n => '€' + new Intl.NumberFormat(form.dataset.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
const total = () => money(items.reduce((sum, i) => sum + Math.max(0, Math.floor(+i.value || 0)) * i.dataset.price, 0));
const showTotal = () => { form.querySelector('output').textContent = total(); };
form.addEventListener('input', showTotal);
// Shop steps for usage measurement. Never put anything typed in the name, town or notes fields in here.
const step = (name, detail) => document.dispatchEvent(new CustomEvent('shop', { detail: { name, ...detail } }));
form.addEventListener('change', ({ target: i }) => {
  if (i.dataset.item && i.checkValidity()) step('shop.quantity', { item: i.name, quantity: +i.value });
});
showTotal();
form.addEventListener('submit', event => {
  event.preventDefault();
  const error = form.querySelector('.error'), result = form.querySelector('.result');
  const lines = items.filter(i => +i.value > 0).map(i => `${i.value} × ${i.dataset.item}: ${money(i.value * i.dataset.price)}`);
  error.textContent = lines.length ? '' : form.dataset.none;
  result.hidden = !lines.length;
  if (!lines.length) return;
  lines.push(`${form.dataset.total}: ${total()}`, '');
  for (const i of form.querySelectorAll('[data-label]')) if (i.value.trim()) lines.push(`${i.dataset.label}: ${i.value.trim()}`);
  const body = lines.join('\n');
  result.querySelector('pre').textContent = body;
  result.focus();
  step('shop.order_prepared', { items: items.filter(i => +i.value > 0).map(i => `${i.name}:${+i.value}`).join(','), total: items.reduce((sum, i) => sum + i.value * i.dataset.price, 0) });
  const { email, subject } = form.dataset;
  if (email) location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
});
