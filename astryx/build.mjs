// index.html의 data-ax="Button variant=primary size=lg" 표시마다 실제 Astryx 부품을 렌더링해 class를 채우고,
// 쓰인 CSS만 골라 assets/css/astryx.css로 저장. 실행: npm run build (여러 번 돌려도 결과 같음)
// class에서 "astryx-" 앞은 사이트용 이름(직접 수정), 뒤는 자동 생성(수정 금지)
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import postcss from 'postcss';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {Card} from '@astryxdesign/core/Card';
import {Token} from '@astryxdesign/core/Token';
import {generateThemeCSS} from '@astryxdesign/core/theme';
import {portfolioTheme} from './portfolio.mjs';

const parts = {Button, Badge, Card, Token};
const file = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const read = (p) => readFileSync(file(p), 'utf8');

// 1. 부품 → class와 data-* 속성
const used = new Set();
const render = (tag, spec) => {
  const [name, ...rest] = spec.trim().split(/\s+/);
  if (!parts[name]) throw new Error(`data-ax에 없는 부품: ${name}`);
  const props = Object.fromEntries(rest.map((s) => { const [k, v = true] = s.split('='); return [k, v]; }));
  if (tag === 'a') props.href = '#';
  const root = renderToStaticMarkup(createElement(parts[name], {label: 'x', ...props})).match(/^<[^>]+>/)[0];
  const cls = root.match(/class="([^"]+)"/)[1];
  cls.split(' ').forEach((c) => used.add(c));
  return {cls, data: [...root.matchAll(/ (data-(?:variant|size|color|elevation)="[^"]*")/g)].map((m) => m[1])};
};
let count = 0;
const html = read('index.html').replace(/<(\w+)((?:\s+[\w-]+(?:="[^"]*")?)*?\s+data-ax="([^"]+)"(?:\s+[\w-]+(?:="[^"]*")?)*)\s*>/g, (_, tag, attrs, spec) => {
  const {cls, data} = render(tag, spec);
  const own = (attrs.match(/\sclass="([^"]*)"/)?.[1] ?? '').split(/(?:^|\s+)astryx-/)[0].trim();
  const rest = attrs.replace(/\s(?:class|data-(?:variant|size|color|elevation))="[^"]*"/g, '');
  count += 1;
  return `<${tag} class="${[own, cls].filter(Boolean).join(' ')}"${rest} ${data.join(' ')}>`;
});
const marks = html.match(/\sdata-ax="/g)?.length ?? 0;
if (!count || count !== marks) throw new Error(`data-ax ${marks}곳 중 ${count}곳만 처리됨`);

// 2. CSS: 쓰인 class의 규칙만. 테마는 부품 규칙(component)만 쓰고 기본 글자 모양(prose)은 style.css가 담당.
// (CLI의 theme build는 Node 24가 한글 경로에서 파일을 지울 때 꺼지는 문제로 쓰지 않음) @scope는 아직 지원하지 않는 브라우저가 있어 일반 선택자로 풀어 씀
const scope = '[data-astryx-theme="portfolio"]';
const css = postcss.parse(read('node_modules/@astryxdesign/core/dist/astryx.css')
  + `@layer astryx-theme {${generateThemeCSS(portfolioTheme).component}}`);
css.walkComments((c) => c.remove());
css.walkAtRules('scope', (s) => {
  s.walkRules((r) => { r.selectors = r.selectors.map((x) => (x.startsWith(':scope') ? x.replace(':scope', scope) : `${scope} ${x}`)); });
  s.replaceWith(s.nodes);
});
css.walkRules((r) => {
  if (r.parent.name?.endsWith('keyframes')) return;
  const keep = r.selectors.filter((s) => !/astryx-media|:scope/.test(s) && [...s.matchAll(/\.([a-zA-Z_][\w-]*)/g)].every((m) => used.has(m[1])));
  if (keep.length) r.selectors = keep; else r.remove();
});
// 아무 데서도 쓰지 않는 변수 · 애니메이션 정리 (정리할 것이 없을 때까지)
const site = read('assets/css/style.css');
for (let before = -1, now = 0; before !== now;) {
  before = now;
  const refs = new Set((css.toString() + site).match(/(?<=var\(\s*)--[\w-]+/g));
  const anims = [];
  css.walkDecls(/^animation|^--/, (d) => { anims.push(d.value); });
  css.walkDecls(/^--/, (d) => { if (!refs.has(d.prop)) { d.remove(); now += 1; } });
  css.walkAtRules((a) => {
    if (a.name === 'property' ? !refs.has(a.params) : a.name.endsWith('keyframes') ? !anims.some((v) => v.includes(a.params)) : a.nodes && !a.nodes.length) { a.remove(); now += 1; }
  });
  css.walkRules((r) => { if (!r.nodes.length) { r.remove(); now += 1; } });
  now += before;
}

writeFileSync(file('index.html'), html);
writeFileSync(file('assets/css/astryx.css'), `/* 자동 생성 (npm run build). 직접 고치지 말 것: 색 · 글꼴은 astryx/portfolio.mjs */\n${css}`);
console.log(`부품 ${count}곳 적용, astryx.css ${(css.toString().length / 1024).toFixed(1)}KB`);
