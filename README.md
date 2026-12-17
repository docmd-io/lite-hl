<div align="center">

  <h1>lite-hl</h1>

  <p>
    <b>Zero-config heuristic syntax highlighter for Node.js, browsers, and edge runtimes.</b><br/>
    Highlights every language in a single pass with a micro footprint and optional <code>highlight.js</code> CSS compatibility.
  </p>

  <p>
    <a href="https://www.npmjs.com/package/lite-hl"><img src="https://img.shields.io/npm/v/lite-hl.svg?style=flat-square&color=CB3837" alt="npm version"></a>
    <a href="https://www.npmjs.com/package/lite-hl?activeTab=versions"><img src="https://img.shields.io/npm/dm/lite-hl.svg?style=flat-square&color=38bd24" alt="monthly downloads"></a>
    <a href="https://github.com/docmd-io/lite-hl"><img src="https://img.shields.io/github/stars/docmd-io/lite-hl?style=flat-square&logo=github" alt="GitHub stars"></a>
    <a href="https://github.com/docmd-io/lite-hl/blob/main/LICENSE"><img src="https://img.shields.io/github/license/docmd-io/lite-hl.svg?style=flat-square&color=A31F34" alt="MIT licence"></a>
  </p>

  <p><b>
    <a href="https://docs.docmd.io/lite-hl/">Documentation</a> &nbsp;•&nbsp;
    <a href="https://www.npmjs.com/package/lite-hl">npm</a> &nbsp;•&nbsp;
    <a href="https://github.com/docmd-io/lite-hl/issues">Issues</a>
  </b></p>

</div>

## Install

```bash
npm install lite-hl
```

## Quick Start

```ts
import { highlight } from 'lite-hl';

const { value } = highlight('function init() { return true; }', {
  mimicHljs: true
});
```

## Capabilities

* **Zero language grammars to register:** Uses a single-pass heuristic tokeniser covering general-purpose languages without shipping per-language grammar bundles.
* **Smart plaintext, Markdown, and shell handling:** Safely bypasses plaintext blocks while accurately tokenising Markdown structures and shell scripts.
* **Drop-in `highlight.js` CSS mode:** Set `mimicHljs: true` to emit `hljs-*` class names compatible with existing stylesheets.
* **ESM and runtime agnostic:** Runs cleanly in Node.js, modern browsers, and Cloudflare Workers.

**[Read the full lite-hl documentation →](https://docs.docmd.io/lite-hl/)**

## Ecosystem

`lite-hl` is an independent library maintained within the [docmd](https://github.com/docmd-io/docmd) ecosystem.

## Licence

MIT Licence. See [LICENSE](https://github.com/docmd-io/lite-hl/blob/main/LICENSE) for details.