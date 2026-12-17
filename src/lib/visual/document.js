import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

function asset(name, encoding = 'utf8') {
  return readFileSync(new URL('./ui/' + name, import.meta.url), encoding).replaceAll('\r\n', '\n');
}

export function visualDocument(model) {
  const css = asset('tokens.css').replace(
    /url\((manrope|plex)\.woff2\)/g,
    (_, font) => 'url(data:font/woff2;base64,' + asset(font + '.woff2', 'base64') + ')'
  );
  const code = [
    asset('components.js'),
    asset('terrain.js'),
    asset(model ? 'project.js' : 'demo.js'),
  ].join('\n');
  const hash = createHash('sha256').update(code).digest('base64');
  const policy =
    "default-src 'none'; script-src 'sha256-" +
    hash +
    "'; style-src 'unsafe-inline'; font-src data:; base-uri 'none'; form-action 'none'";
  // A JSON script is still raw text to the HTML tokenizer.
  const data = JSON.stringify(model).replaceAll('<', '\\u003c');
  return asset('shell.html')
    .replace(
      '<!--head-->',
      () =>
        '<meta http-equiv="Content-Security-Policy" content="' +
        policy +
        '"><style>' +
        css +
        '</style>'
    )
    .replace(
      '<!--body-->',
      () =>
        '<script type="application/json" id="data">' +
        data +
        '</script><script>' +
        code +
        '</script><script type="text/plain" id="font-licenses">' +
        asset('manrope-LICENSE.txt') +
        '\n' +
        asset('plex-LICENSE.txt') +
        '</script>'
    );
}
