// Feedback goes to the small server that Energiewende uses too (tools/feedback-worker in that repository). It must know the name "cookita".
// A function of its own, not just { }: from a plain block its functions leak out, and its show() once replaced the one that paints the kitchen.
(() => {
const URL_ = 'https://energiewende-feedback.henrikeloe.workers.dev', DRAFT = 'cookita-feedback';
const $ = id => document.getElementById(id), box = $('feedback'), text = box.querySelector('textarea'), send = box.querySelector('.send'), status = box.querySelector('[role=status]'), kinds = [...box.querySelectorAll('[data-k]')];
let kind = 'bug', sending = false, note = '', id = '', idFor = '', back = false;
const say = () => {
  kinds.forEach(b => { b.setAttribute('aria-pressed', b.dataset.k === kind); b.disabled = sending; });
  text.placeholder = tr('What should we know?'); text.setAttribute('aria-label', text.placeholder); text.disabled = sending;
  send.textContent = tr(sending ? 'Sending…' : 'Send'); send.disabled = sending || text.value.trim().length < 3;
  status.textContent = note && tr(note);
};
const keep = v => { try { v ? localStorage.setItem(DRAFT, v) : localStorage.removeItem(DRAFT); } catch {} };
try { text.value = localStorage.getItem(DRAFT) || ''; } catch {}
function show(fromSettings) { back = fromSettings; if (!sending) note = ''; $('options').hidden = true; box.hidden = false; say(); box.querySelector('.shut').focus(); }
async function deliver() {
  const words = text.value.trim();
  if (sending || words.length < 3) return; // a double tap sends once
  sending = true; note = ''; say();
  // One id per message: a new try after a lost answer sends the same id, and the server keeps the message once. A changed message is a new one.
  const message = kind + '|' + words;
  if (idFor !== message) { id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); idFor = message; }
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
  try {
    const dish = scene.hidden ? 'map' : LEVELS[+stopEl.dataset.i];
    const r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal, body: JSON.stringify({ id, category: kind, text: words, version: `${dish} ${tr.lang}`, source: 'cookita' }) });
    if (r.ok) { id = idFor = text.value = ''; keep(''); note = 'Thank you! Your message has arrived.'; } // only now the text may go
    else note = r.status === 429 ? 'Too many messages. Please wait 10 minutes.' : 'It could not be sent. Your text is still here, please try again later.';
  } catch { note = 'It could not be sent. Your text is still here, please try again later.'; }
  clearTimeout(timer); sending = false; say();
}
kinds.forEach(b => { b.onclick = () => { kind = b.dataset.k; say(); }; });
text.oninput = () => { note = ''; keep(text.value); say(); };
text.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); };
send.onclick = deliver;
$('to-feedback').onclick = () => show(true);
$('say-it').onclick = e => { $('to-options').click(); show(false); };
const shut = box.querySelector('.shut'), closeAll = shut.onclick; // from the settings back to the settings, from the main menu back to the menu
shut.onclick = e => { if (!back) return closeAll(e); box.hidden = true; $('options').hidden = false; $('to-feedback').focus(); };
})();
