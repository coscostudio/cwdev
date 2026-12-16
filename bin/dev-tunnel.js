/**
 * `pnpm dev:tunnel`: runs the dev server and opens a Cloudflare quick tunnel to it, so the dev
 * bundle can be loaded on a phone or any other device. Prints the <script> tag to paste into
 * the Webflow head code. Needs cloudflared (brew install cloudflared); no Cloudflare account.
 */
import { spawn } from 'node:child_process';
import { Resolver } from 'node:dns';
import { get as httpsGet } from 'node:https';

const PORT = 3000;
const children = [];
let exiting = false;

const shutdown = (code = 0) => {
  if (exiting) return;
  exiting = true;
  for (const child of children) child.kill('SIGTERM');
  process.exit(code);
};

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

const run = (command, args, options) => {
  const child = spawn(command, args, options);
  children.push(child);
  child.on('exit', (code) => shutdown(code ?? 0));
  return child;
};

// Dev server: esbuild watch + serve on localhost:3000 (same as `pnpm dev`)
run(process.execPath, ['./bin/build.js'], {
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'development' },
});

// Quick tunnel: a new random https://*.trycloudflare.com address each run
const tunnel = run(
  'cloudflared',
  ['tunnel', '--no-autoupdate', '--url', `http://localhost:${PORT}`],
  {
    stdio: ['ignore', 'pipe', 'pipe'],
  }
);

tunnel.on('error', (error) => {
  console.error(
    error.code === 'ENOENT'
      ? '\ncloudflared is not installed. Install it with: brew install cloudflared\n'
      : error
  );
  shutdown(1);
});

let tunnelUrl;
const onTunnelOutput = (chunk) => {
  const text = chunk.toString();
  if (process.env.DEBUG_TUNNEL) process.stderr.write(text);
  if (tunnelUrl) return;

  const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
  if (!match) return;

  tunnelUrl = match[0];
  waitUntilReachable(`${tunnelUrl}/index.js`).then(printScriptTag);
};
tunnel.stdout.on('data', onTunnelOutput);
tunnel.stderr.on('data', onTunnelOutput);

// The new hostname takes a few seconds to go live; wait for it before printing the tag.
// Resolve it through Cloudflare's DNS: asking the system resolver too early makes macOS cache
// "not found" for the address, and then this Mac can't open it for a while.
const resolver = new Resolver();
resolver.setServers(['1.1.1.1', '1.0.0.1']);
const lookup = (hostname, options, callback) =>
  resolver.resolve4(hostname, (error, addresses) => {
    if (error) return callback(error);
    if (options.all)
      return callback(
        null,
        addresses.map((address) => ({ address, family: 4 }))
      );
    callback(null, addresses[0], 4);
  });

const isReachable = (url) =>
  new Promise((resolve) => {
    const request = httpsGet(url, { lookup, timeout: 5000 }, (response) => {
      response.resume();
      resolve(response.statusCode === 200);
    });
    request.on('timeout', () => request.destroy());
    request.on('error', () => resolve(false));
  });

async function waitUntilReachable(url) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await isReachable(url)) return true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

function printScriptTag(reachable) {
  const tag = `<script defer src="${tunnelUrl}/index.js"></script>`;
  const line = '─'.repeat(tag.length + 4);

  console.log(`\n┌${line}┐`);
  console.log(
    `│  Dev tunnel ${reachable ? 'ready' : 'started (not reachable yet)'}`.padEnd(line.length + 1) +
      '│'
  );
  console.log(`│${' '.repeat(line.length)}│`);
  console.log(`│  ${tag}  │`);
  console.log(`└${line}┘`);
  console.log(
    'Paste the tag into Webflow Site settings → Custom code → Head in place of the jsDelivr\n' +
      'script, and publish to staging. The address changes every run. Put the jsDelivr tag\n' +
      'back when you are done. Ctrl+C stops the server and the tunnel.\n'
  );
}
