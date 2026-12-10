// Сборщик промпта Persona Tuning — зеркало amoore-ai-rust/src/persona.rs (те же фразы из persona.json).
// Используется Edge Function bot-preview и тестом amoore-dev/qa/persona.test.js.
export const clamp = (v) => Math.min(100, Math.max(0, Math.trunc(Number(v)) || 0));
export const band = (v) => { v = clamp(v); return v <= 33 ? 'low' : v <= 66 ? 'mid' : 'high'; };
export const fragment = (P, slider, v) => P.sliders[slider][band(v)];

export function sanitize(s, max, multiline) {
  let out = '';
  for (const ch of String(s == null ? '' : s)) {
    if ((ch === '\n' || ch === '\r') && multiline) out += '\n';
    else if (ch === '\t') out += ' ';
    else if (/[\u0000-\u001f\u007f-\u009f]/.test(ch)) out += ' ';
    else if (ch === '<' || ch === '>' || ch === '`') out += ' ';
    else out += ch;
  }
  while (out.includes('===')) out = out.replace(/===/g, '=');
  while (out.includes('\n\n\n')) out = out.replace(/\n\n\n/g, '\n\n');
  while (out.includes('  ')) out = out.replace(/  /g, ' ');
  return Array.from(out.trim()).slice(0, max).join('').trim();
}
export const isHttps = (u) => { u = String(u || '').trim(); return u.length >= 11 && u.length <= 308 && /^https:\/\//i.test(u) && !/[\s\u0000-\u001f]/.test(u); };

export function buildSystemPrompt(P, mode, p, userName = '', facts = [], summary = '') {
  const parts = [P.base[mode], fragment(P, 'formality', p.formality), fragment(P, 'responsiveness', p.responsiveness), fragment(P, 'sincerity', p.sincerity), fragment(P, 'artistry', p.artistry)];
  const block = [];
  const name = sanitize(userName, 40, false);
  if (name) block.push(`Собеседника зовут ${name}.`);
  if (mode === 'business') {
    const company = sanitize(p.company_name, P.limits.company, false); if (company) block.push(`${P.labels.company}: ${company}`);
    if (isHttps(p.website_url)) block.push(`${P.labels.site}: ${sanitize(p.website_url, P.limits.site, false)}`);
    const hours = sanitize(p.working_hours, P.limits.hours, false); if (hours) block.push(`${P.labels.hours}: ${hours}`);
    const instr = sanitize(p.custom_instructions, P.limits.instruction, true); if (instr) block.push(`${P.labels.instruction}:\n${instr}`);
  }
  const cf = facts.map((f) => sanitize(f, 300, false)).filter(Boolean).slice(0, 50);
  if (cf.length) block.push('Что известно о собеседнике:\n' + cf.map((f) => `- ${f}`).join('\n'));
  const sum = sanitize(summary, 1200, true); if (sum) block.push(`Кратко о прошлых беседах: ${sum}`);
  if (block.length) { parts.push(P.guard); parts.push(`=== ДАННЫЕ ===\n${block.join('\n')}\n=== КОНЕЦ ДАННЫХ ===`); }
  return parts.filter(Boolean).join('\n\n');
}
