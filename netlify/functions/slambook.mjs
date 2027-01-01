// GET /api/slambook → public list of slam book notes, newest first.
// Reads the "slambook" form's verified (non-spam) submissions from the Netlify API.
// Needs env var NETLIFY_API_TOKEN (a personal access token), set in the Netlify UI.
// Deleting a submission in Netlify removes it from the wall.

const API = 'https://api.netlify.com/api/v1';
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

export default async (req, context) => {
  const token = process.env.NETLIFY_API_TOKEN;
  const siteId = context?.site?.id ?? process.env.SITE_ID;
  const json = (status, body, maxAge = 0) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${maxAge}` },
    });

  if (!token || !siteId) return json(503, { error: 'not configured', notes: [] });

  try {
    const auth = { headers: { authorization: `Bearer ${token}` } };
    const forms = await (await fetch(`${API}/sites/${siteId}/forms`, auth)).json();
    const form = Array.isArray(forms) && forms.find((f) => f.name === 'slambook');
    if (!form) return json(200, { notes: [] }, 60);

    const subs = await (await fetch(`${API}/forms/${form.id}/submissions?per_page=100`, auth)).json();
    const notes = (Array.isArray(subs) ? subs : [])
      .map((s) => ({
        name: clip(s.data?.name, 60),
        relation: clip(s.data?.relation, 40),
        word: clip(s.data?.word, 30),
        note: clip(s.data?.note, 800),
        date: s.created_at,
      }))
      .filter((n) => n.name && n.note)
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    return json(200, { notes }, 60);
  } catch {
    return json(502, { error: 'upstream error', notes: [] });
  }
};

export const config = { path: '/api/slambook' };
