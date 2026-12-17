// 日本語の文章に、意味のまとまりごとの改行位置（<wbr>）を入れる。
// 例）「落としたい人/に。」のような、言葉の途中での改行を防ぐ。
// CSS 側の `word-break: keep-all` と組み合わせて使う。
//
// 使い方（文章を書き換えたあとに、もう一度実行する）:
//   cd design/tools && node wbr.js
//
// 何回実行しても同じ結果になる（入れる前に、前回の <wbr> を消す）。

const fs = require('fs');
const path = require('path');
const { loadDefaultJapaneseParser } = require('budoux');

const parser = loadDefaultJapaneseParser();
const SITE = path.join(__dirname, '..', 'hibi-fit-lp');
const FILES = ['index.html', 'reserve.html'];
// この中の文字は、さわらない
const SKIP = ['script', 'style', 'svg', 'textarea', 'option', 'title', 'noscript'];
const JA = /[\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/;

for (const file of FILES) {
  const fullPath = path.join(SITE, file);
  const html = fs.readFileSync(fullPath, 'utf8').replace(/<wbr>/g, '');
  const start = html.indexOf('<body');
  const head = html.slice(0, start);
  const body = html.slice(start);

  // タグと、タグの間の文字に分ける
  const parts = body.split(/(<[^>]+>)/);
  const stack = [];
  let count = 0;
  const out = parts.map((part) => {
    if (part.startsWith('<')) {
      const m = part.match(/^<\/?\s*([a-zA-Z0-9]+)/);
      if (m) {
        const tag = m[1].toLowerCase();
        if (SKIP.includes(tag)) {
          if (part.startsWith('</')) stack.pop();
          else if (!part.endsWith('/>')) stack.push(tag);
        }
      }
      return part;
    }
    if (stack.length || !JA.test(part)) return part;
    // 前後の空白・改行はそのまま残す
    const [, lead, text, trail] = part.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const phrases = parser.parse(text);
    count += phrases.length - 1;
    return lead + phrases.join('<wbr>') + trail;
  });

  fs.writeFileSync(fullPath, head + out.join(''));
  console.log(`${file}: ${count} か所に改行位置を入れました`);
}
