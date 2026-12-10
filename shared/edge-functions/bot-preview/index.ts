// Supabase Edge Function: bot-preview — «Пример ответа» в настройках бота (один запрос к ИИ по кнопке).
// Деплой: supabase functions deploy bot-preview   (JWT обязателен; секрет GROQ_API_KEY уже задан для ai-copy)
import { buildSystemPrompt } from './persona.mjs';
import P from './persona.json' with { type: 'json' };

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const step5 = (v: unknown) => Math.min(100, Math.max(0, Math.round(Number(v) / 5) * 5 || 0));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization'); if (!auth) return json({ error: 'Unauthorized' }, 401);
    const key = Deno.env.get('GROQ_API_KEY'); if (!key) return json({ error: 'GROQ_API_KEY не задан' }, 500);
    const url = Deno.env.get('SUPABASE_URL')!, anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const me = await fetch(`${url}/auth/v1/user`, { headers: { Authorization: auth, apikey: anon } });
    if (!me.ok) return json({ error: 'Unauthorized' }, 401);
    const b = await req.json().catch(() => ({}));
    const mode = b.mode === 'business' ? 'business' : 'private';
    const p = { formality: step5(b.formality), responsiveness: step5(b.responsiveness), sincerity: step5(b.sincerity), artistry: step5(b.artistry),
      company_name: String(b.company_name || ''), website_url: String(b.website_url || ''), working_hours: String(b.working_hours || ''), custom_instructions: String(b.custom_instructions || '') };
    const system = buildSystemPrompt(P, mode, p, '');
    const ask = mode === 'business' ? 'Здравствуйте! Расскажите, чем вы занимаетесь и как с вами связаться?' : 'Привет! Как у тебя дела и чем ты можешь помочь?';
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-20b', temperature: 0.8, max_tokens: 400, messages: [{ role: 'system', content: system }, { role: 'user', content: ask }] }),
    });
    if (!r.ok) return json({ error: 'Провайдер ИИ недоступен' }, 502);
    const j = await r.json();
    return json({ text: String(j?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim().slice(0, 1500) });
  } catch (e) { return json({ error: String(e) }, 500); }
});
