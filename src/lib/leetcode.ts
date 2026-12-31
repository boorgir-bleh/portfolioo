// Fetches LeetCode solved counts at build time (each Netlify deploy refreshes them).
// Falls back to the value in site.json if LeetCode can't be reached.
// Uses node:https with no keep-alive: global fetch leaves a socket open that crashes Node on exit on Windows.
import https from 'node:https';

export interface LeetCodeStats { all: string; easy?: number; medium?: number; hard?: number }

function postJson(url: string, body: unknown, timeoutMs = 8000): Promise<any> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = https.request(
      url,
      {
        method: 'POST',
        agent: false,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
          Referer: 'https://leetcode.com',
          Connection: 'close',
        },
        timeout: timeoutMs,
      },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
    req.end(data);
  });
}

export async function getLeetCodeStats(profileUrl: string, fallback: string): Promise<LeetCodeStats> {
  const username = profileUrl.replace(/\/+$/, '').split('/').pop();
  if (!username || username.includes('[') || process.env.LEETCODE_OFFLINE) return { all: fallback };
  try {
    const json = await postJson('https://leetcode.com/graphql', {
      query: 'query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}}}',
      variables: { u: username },
    });
    const rows: { difficulty: string; count: number }[] = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum ?? [];
    const get = (d: string) => rows.find((r) => r.difficulty === d)?.count;
    const all = get('All');
    if (all === undefined) return { all: fallback };
    return { all: String(all), easy: get('Easy'), medium: get('Medium'), hard: get('Hard') };
  } catch {
    return { all: fallback };
  }
}
