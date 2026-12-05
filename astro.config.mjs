// 웹사이트 빌드 설정
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import YAML from 'yaml';

const site = YAML.parse(fs.readFileSync('./config/site.yaml', 'utf8'));
const base = site.base === '/' ? '' : site.base;

// 본문의 상대 경로 자료(files/...)를 웹사이트 주소(/media/<id>/files/...)로 변경
function rehypeMediaLinks() {
  return (tree, file) => {
    const m = /content[\\/]experiences[\\/]([^\\/]+)[\\/]/.exec(file.path ?? file.history?.[0] ?? '');
    if (!m) return;
    const id = m[1];
    const fix = (v) => (typeof v === 'string' && /^(\.\/)?files\//.test(v) ? `${base}/media/${id}/${v.replace(/^\.\//, '')}` : v);
    const walk = (n) => {
      if (n.type === 'element') {
        if (n.tagName === 'a') n.properties.href = fix(n.properties.href);
        if (n.tagName === 'img') {
          n.properties.src = fix(n.properties.src);
          n.properties.loading = 'lazy';
          n.properties.decoding = 'async';
        }
        // 다른 기록으로 가는 링크 (../koaltq/)
        if (n.tagName === 'a' && typeof n.properties.href === 'string') {
          const r = /^\.\.\/([a-z0-9-]+)\/?(index\.md)?$/.exec(n.properties.href);
          if (r) n.properties.href = `${base}/archive/${r[1]}/`;
        }
        // 표는 가로 스크롤 상자로
      }
      n.children?.forEach(walk);
    };
    walk(tree);
  };
}

export default defineConfig({
  site: site.site,
  base: site.base,
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
  markdown: { rehypePlugins: [rehypeMediaLinks] },
  image: { service: { entrypoint: 'astro/assets/services/noop' } },
});
