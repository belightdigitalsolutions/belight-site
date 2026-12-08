// BELIGHT: serves the site from /public and handles the admin-panel login (GitHub OAuth for Decap CMS).
// Needs Cloudflare variables: GITHUB_CLIENT_ID (text) and GITHUB_CLIENT_SECRET (secret).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/auth') return auth(url, env);
    if (url.pathname === '/api/callback') return callback(request, url, env);
    if (url.pathname === '/admin' ) return Response.redirect(url.origin + '/admin/index.html', 301);
    if (url.pathname.endsWith('/')) {
      return env.ASSETS.fetch(new Request(new URL(url.pathname + 'index.html' + url.search, url), request));
    }
    return env.ASSETS.fetch(request);
  }
};

function auth(url, env) {
  const state = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  gh.searchParams.set('redirect_uri', `${url.origin}/api/callback`);
  gh.searchParams.set('scope', 'repo,user');
  gh.searchParams.set('state', state);
  return new Response(null, { status: 302, headers: {
    Location: gh.toString(),
    'Set-Cookie': `cms_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  }});
}

async function callback(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = (request.headers.get('Cookie') || '').match(/cms_state=([^;]+)/);
  const send = (status, content) => new Response(`<!doctype html><html><body><script>
(function(){
  function receive(e){
    window.opener.postMessage('authorization:github:${status}:' + JSON.stringify(${JSON.stringify(content)}), e.origin);
    window.removeEventListener('message', receive, false);
  }
  window.addEventListener('message', receive, false);
  window.opener.postMessage('authorizing:github', '*');
})();
</script></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  if (!code || !cookie || cookie[1] !== state) return send('error', { message: 'Invalid login state' });
  const r = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'belight-cms' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code })
  });
  const j = await r.json();
  if (!j.access_token) return send('error', { message: j.error_description || 'Login failed' });
  return send('success', { token: j.access_token, provider: 'github' });
}
