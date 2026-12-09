export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/auth') {
      const redirectUrl = new URL('https://github.com');
      redirectUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
      redirectUrl.searchParams.set('redirect_uri', `${url.origin}/api/callback`);
      redirectUrl.searchParams.set('scope', 'repo user');
      return Response.redirect(redirectUrl.toString(), 302);
    }

    if (url.pathname === '/api/callback') {
      const code = url.searchParams.get('code');
      const response = await fetch('https://github.com', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'accept': 'application/json',
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
        }),
      });

      const result = await response.json();
      const content = `
        <script>
          (function() {
            function receiveMessage(e) {
              window.opener.postMessage(
                'authorization:github:success:${JSON.stringify({ token: result.access_token, provider: 'github' })}',
                e.origin
              );
            }
            window.addEventListener("message", receiveMessage, false);
            window.opener.postMessage("authorizing:github", "*");
          })()
        </script>
      `;
      return new Response(content, { headers: { 'content-type': 'text/html;charset=UTF-8' } });
    }

    return env.ASSETS.fetch(request);
  }
};
