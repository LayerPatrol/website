// Newsletter form: sends the address to Brevo and stays on the page. Without JavaScript the form opens Brevo's own page.
const form = document.querySelector('.news form'), error = form.querySelector('.error'), button = form.querySelector('button');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const label = button.textContent;
  error.textContent = '';
  button.disabled = true;
  button.textContent = form.dataset.wait;
  try {
    const reply = await fetch(`${form.action}?isAjax=1`, { method: 'POST', body: new FormData(form), credentials: 'omit' });
    if (!reply.ok || !(await reply.json()).success) throw new Error('not accepted');
    for (const part of form.children) part.hidden = !part.matches('.done');
    form.querySelector('.done').focus();
  } catch {
    error.textContent = form.dataset.failed;
  }
  button.disabled = false;
  button.textContent = label;
});
