export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.endsWith('/api/auth')) {
      const authHost = 'https://' + 'github.com';
      const redirectUrl = new URL(authHost + '/login/oauth/authorize');
      redirectUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
      redirectUrl.searchParams.set('redirect_uri', `${url.origin}/api/callback`);
      redirectUrl.searchParams.set('scope', 'repo user');
      return Response.redirect(redirectUrl.toString(), 302);
    }

    if (url.pathname.endsWith('/api/callback')) {
      const code = url.searchParams.get('code');
      const authHost = 'https://' + 'github.com';
      const response = await fetch(authHost + '/login/oauth/access_token', {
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
