// Dev only (injected by bin/build.js): reload the page when the bundle is rebuilt.
// Talks to the server this script was loaded from, so it works on localhost and through
// `pnpm dev:tunnel`.
const liveReloadScript = document.currentScript;
const liveReloadUrl =
  liveReloadScript instanceof HTMLScriptElement && liveReloadScript.src
    ? new URL(liveReloadScript.src)
    : new URL(`${SERVE_ORIGIN}/index.js`);

if (liveReloadUrl.hostname.endsWith('.trycloudflare.com')) {
  // Cloudflare quick tunnels hold back esbuild's event stream, so poll the bundle instead.
  let lastBundle;
  const poll = async () => {
    try {
      const response = await fetch(liveReloadUrl.href, { cache: 'no-store' });
      const bundle = await response.text();
      if (lastBundle !== undefined && bundle !== lastBundle) {
        location.reload();
        return;
      }
      lastBundle = bundle;
    } catch {
      // server restarting or tunnel down: keep trying
    }
    setTimeout(poll, 1000);
  };
  poll();
} else {
  new EventSource(`${liveReloadUrl.origin}/esbuild`).addEventListener('change', () =>
    location.reload()
  );
}
