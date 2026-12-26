import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Todo link relativo do README e de docs/ aponta para um arquivo que existe (#14).
const raiz = process.cwd();

function markdowns(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const c = join(pasta, nome);
    return statSync(c).isDirectory() ? markdowns(c) : nome.endsWith('.md') ? [c] : [];
  });
}

const arquivos = [join(raiz, 'README.md'), ...markdowns(join(raiz, 'docs'))];

describe.each(arquivos.map((a) => [a.slice(raiz.length + 1).replace(/\\/g, '/'), a]))('links de %s', (_nome, arquivo) => {
  const texto = readFileSync(arquivo, 'utf-8').replace(/```[\s\S]*?```/g, '');
  const links = [...texto.matchAll(/\]\(([^)\s]+)\)/g)]
    .map((m) => m[1])
    .filter((l) => !/^(https?:|mailto:|#)/.test(l));

  it('apontam para arquivos que existem', () => {
    const quebrados = links.filter((l) => !existsSync(resolve(dirname(arquivo), l.split('#')[0])));
    expect(quebrados).toEqual([]);
  });
});

// As telas do README (#71): imagens em docs/imagens, cada uma com alt e até 200 KB.
describe('imagens do README', () => {
  const readme = readFileSync(join(raiz, 'README.md'), 'utf-8').replace(/```[\s\S]*?```/g, '');
  const imagens = [
    ...[...readme.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)].map((m) => ({ alt: m[1], src: m[2] })),
    ...[...readme.matchAll(/<img\b[^>]*>/g)].map((m) => ({
      alt: /\balt="([^"]*)"/.exec(m[0])?.[1] ?? '',
      src: /\bsrc="([^"]*)"/.exec(m[0])?.[1] ?? '',
    })),
  ];

  it('mostram a vitrine, o roteiro e o modo gravação, todas em docs/imagens', () => {
    expect(imagens.map((i) => i.src).sort()).toEqual([
      'docs/imagens/gravacao-1366-escuro.jpg',
      'docs/imagens/roteiro-412-claro.jpg',
      'docs/imagens/vitrine-1366-escuro.jpg',
      'docs/imagens/vitrine-375-escuro.jpg',
    ]);
  });

  it.each(imagens.map((i) => [i.src, i]))('%s existe, tem alt e até 200 KB', (_src, { src, alt }) => {
    const caminho = resolve(raiz, src);
    expect(existsSync(caminho)).toBe(true);
    expect(statSync(caminho).size).toBeLessThanOrEqual(200 * 1024);
    expect(alt.trim().length).toBeGreaterThan(20);
  });

  it('dizem a data e a versão da captura', () => {
    const secao = readme.slice(readme.indexOf('## Telas'), readme.indexOf('## Para quem é'));
    // Juntas: a data solta não diz de que versão é a tela. Do site publicado, o build; do computador, o commit.
    expect(secao).toMatch(/^Capturas d.* em \d{2}\/\d{2}\/\d{4}, (build `index-[\w-]+\.js`|commit `[0-9a-f]{7,}`)/m);
  });
});
