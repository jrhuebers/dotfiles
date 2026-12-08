// Exercise the installed renderer with Pi's actual Marked and TUI, without an AI request.
// Optional arguments: package root, Pi's node_modules directory (e.g. npm root -g).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const agent = process.env.PI_CODING_AGENT_DIR || path.join(homedir(), '.pi/agent');
const root = process.argv[2] || path.join(agent, 'npm/node_modules/pi-better-render');
const piModules = process.argv[3] || path.join(
  agent, 'install/releases', readFileSync(path.join(agent, 'install/current-version'), 'utf8').trim(), 'node_modules',
);
const { createJiti } = await import(pathToFileURL(path.join(piModules, 'jiti/lib/jiti.mjs')).href);
const jiti = createJiti(import.meta.url, {
  alias: { '@earendil-works/pi-tui': path.join(piModules, '@earendil-works/pi-tui/dist/index.js') },
});
const { lex, clearLexCache } = await jiti.import(path.join(root, 'src/core/render/lexer.ts'));
const { renderBlocks } = await jiti.import(path.join(root, 'src/core/render/blocks.ts'));
const { plainStyle } = await jiti.import(path.join(root, 'src/core/style.ts'));

function* walk(tokens) {
  for (const token of tokens) {
    yield token;
    if (token.tokens) yield* walk(token.tokens);
    for (const item of token.items || []) yield* walk(item.tokens || []);
  }
}
function checkMath(source, expected, label) {
  clearLexCache();
  const tokens = lex(source, false);
  const all = [...walk(tokens)];
  assert.equal(all.filter(t => t.type === 'heading').length, 0, label + ': false heading');
  assert.deepEqual(all.filter(t => t.type === 'blockMath').map(t => t.text), expected, label);
  assert.equal(tokens.map(t => t.raw).join(''), source, label + ': source changed');
  const received = [];
  renderBlocks(tokens, {
    style: plainStyle(), width: 80, streaming: false, listDepth: 0,
    math: { key: 'test', inline: () => undefined, block: (tex) => { received.push(tex); return ['[math image]']; } },
  });
  assert.deepEqual(received, expected, label + ': renderer did not receive intact formulas');
  // Incremental streaming, then final: no completed formula may be a heading.
  clearLexCache();
  for (let n = 1; n <= source.length; n++) {
    const streamed = lex(source.slice(0, n), true);
    assert.equal([...walk(streamed)].some(t => t.type === 'heading'), false, `${label}: streaming offset ${n}`);
  }
  assert.deepEqual([...walk(lex(source, false))].filter(t => t.type === 'blockMath').map(t => t.text), expected);
}

let fixtures = 0;
for (const [open, close] of [['\\[', '\\]'], ['$$', '$$'], ['\\begin{equation}', '\\end{equation}']]) {
  for (const operator of ['=', '-', '---']) {
    const inner = `X_{\\ell+1}\n${operator}\nX_\\ell-h\\sigma(K_\\ell(X_\\ell)+\\mu X_\\ell).`;
    const formula = `${open}\n${inner}\n${close}`;
    const expected = open.startsWith('\\begin') ? formula : inner;
    checkMath(`Our update is\n${formula}`, [expected], `${open} ${operator}`);
    fixtures++;
  }
}
const formulaA = String.raw`X_{\ell+1}
=
X_\ell-h\sigma(K_\ell(X_\ell)+\mu X_\ell).`;
const formulaB = String.raw`X_{\ell+1}
=
\Gamma_\ell X_\ell-h\sigma(K_\ell(X_\ell)+\mu X_\ell).`;
const screenshot = `Those models used a damping coefficient \\(\\mu\\), distinct from \\(\\Gamma\\). Our update is\n\\[\n${formulaA}\n\\]\n\nEnabling residual scaling gives\n\\[\n${formulaB}\n\\]`;
checkMath(screenshot, [formulaA, formulaB], 'screenshot reproduction');
checkMath(`> Update:\n> \\[\n> x\n> =\n> y\n> \\]`, ['x\n=\ny'], 'blockquote');
checkMath(`- Update:\n  \\[\n  x\n  =\n  y\n  \\]`, ['x\n=\ny'], 'list item');
fixtures += 3;

// Real headings, fenced code, thematic breaks and table parsing must stay unchanged.
for (const [source, type, depth] of [
  ['Real title\n===\n', 'heading', 1],
  ['Real subtitle\n---\n', 'heading', 2],
  ['# ATX title\n', 'heading', 1],
  ['---\n', 'hr'],
  ['```tex\n\\[\nx\n=\ny\n\\]\n```', 'code'],
  ['| A | B |\n|---|---|\n| 1 | 2 |', 'table'],
]) {
  clearLexCache();
  const tokens = lex(source, false).filter(t => t.type !== 'space');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].type, type);
  if (depth) assert.equal(tokens[0].depth, depth);
  fixtures++;
}
clearLexCache();
const titled = lex('Real subtitle\n---\n\\[\nx\n=\ny\n\\]', false);
assert.deepEqual(titled.map(t => t.type), ['heading', 'blockMath']);
fixtures++;
console.log(`Passed ${fixtures} lexer/render fixtures, including character-by-character streaming regressions.`);
