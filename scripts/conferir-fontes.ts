// Confere se as fontes citadas nos roteiros ainda abrem (#58).
// Uso: node scripts/conferir-fontes.ts. Sai com código 1 se houver 404, 410 ou erro de rede.
// O Node 22.18+ roda TypeScript direto, sem compilar (só remove os tipos).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fontesDosRoteiros, precisaDeGet, relatorio, type FonteCitada, type Resposta } from '../src/lib/conferir-fontes.ts';

const LIMITE_MS = 20_000;
const ESPERA_MS = 5_000;
const AO_MESMO_TEMPO = 4;
// O planalto.gov.br derruba a conexão de quem não se apresenta neste formato, o usual dos robôs.
const CABECALHOS = { 'user-agent': 'Mozilla/5.0 (compatible; conferir-fontes)', accept: 'text/html,*/*' };

const raiz = fileURLToPath(new URL('../roteiros', import.meta.url));
const arquivos = Object.fromEntries(
  (readdirSync(raiz, { recursive: true }) as string[])
    .filter((nome) => nome.endsWith('.md'))
    .map((nome) => [nome, readFileSync(join(raiz, nome), 'utf-8')]),
);

async function pedir(url: string, method: 'HEAD' | 'GET'): Promise<Resposta> {
  try {
    const resposta = await fetch(url, { method, headers: CABECALHOS, redirect: 'follow', signal: AbortSignal.timeout(LIMITE_MS) });
    await resposta.body?.cancel();
    return { status: resposta.status };
  } catch (erro) {
    const causa = erro instanceof Error && erro.cause instanceof Error ? erro.cause : erro;
    return { erro: causa instanceof Error ? causa.message : String(causa) };
  }
}

async function conferir(url: string): Promise<Resposta> {
  let resposta = await pedir(url, 'HEAD');
  if (precisaDeGet(resposta)) resposta = await pedir(url, 'GET');
  // Uma queda de rede passageira não pode acusar a fonte: tenta mais uma vez.
  if ('erro' in resposta) {
    await new Promise((r) => setTimeout(r, ESPERA_MS));
    resposta = await pedir(url, 'GET');
  }
  return resposta;
}

const fontes = fontesDosRoteiros(arquivos);
const fila = [...fontes];
const conferidas: { fonte: FonteCitada; resposta: Resposta }[] = [];
await Promise.all(
  Array.from({ length: AO_MESMO_TEMPO }, async () => {
    for (let fonte = fila.shift(); fonte; fonte = fila.shift()) {
      conferidas.push({ fonte, resposta: await conferir(fonte.url) });
    }
  }),
);

const { ok, avisos, quebradas } = relatorio(conferidas);
console.log(`${fontes.length} fontes diferentes: ${ok} abrem, ${avisos.length} com aviso, ${quebradas.length} quebradas.`);
if (avisos.length) console.log(`\nAbra à mão (o site recusou a conferência ou falhou):\n- ${avisos.join('\n- ')}`);
if (quebradas.length) {
  console.error(`\nFontes quebradas:\n- ${quebradas.join('\n- ')}\n\nO que fazer: docs/como-escrever-um-roteiro.md, "Quando uma fonte quebra".`);
  process.exitCode = 1;
}
