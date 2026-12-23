import { parse as lerYaml } from 'yaml';

/**
 * Confere se as fontes citadas nos roteiros ainda abrem (#58).
 * Só o 404, o 410 e o erro de rede reprovam. Um 403 ou um 429 é o site recusando o robô,
 * e um 5xx costuma passar sozinho: viram aviso, para alguém abrir à mão.
 */
export type Situacao = 'ok' | 'aviso' | 'quebrada';

/** O que voltou de uma URL: o status HTTP ou o texto do erro de rede. */
export type Resposta = { status: number } | { erro: string };

export interface FonteCitada {
  url: string;
  /** Roteiros que citam a URL, sem repetir. */
  roteiros: string[];
}

export interface Relatorio {
  ok: number;
  avisos: string[];
  quebradas: string[];
}

const CABECALHO = /^---\r?\n([\s\S]*?)\r?\n---/;

/** Lê as `fontes` de cada roteiro. O trecho depois de `#` não vai ao servidor e sai da URL. */
export function fontesDosRoteiros(arquivos: Record<string, string>): FonteCitada[] {
  const porUrl = new Map<string, Set<string>>();
  for (const [caminho, texto] of Object.entries(arquivos)) {
    const nome = caminho.split(/[\\/]/).pop()!;
    if (nome.startsWith('_')) continue;
    const cabecalho = CABECALHO.exec(texto)?.[1];
    const dados = (cabecalho ? lerYaml(cabecalho) : null) as { fontes?: { url?: unknown }[] } | null;
    const urls = (dados?.fontes ?? []).map((f) => f?.url).filter((u): u is string => typeof u === 'string');
    if (urls.length === 0) throw new Error(`${caminho}: nenhuma fonte lida`);
    for (const url of urls) {
      const semTrecho = url.split('#')[0];
      porUrl.set(semTrecho, (porUrl.get(semTrecho) ?? new Set()).add(nome.replace(/\.md$/, '')));
    }
  }
  return [...porUrl].map(([url, roteiros]) => ({ url, roteiros: [...roteiros] }));
}

/** Um `HEAD` com erro não prova nada: há site que só responde ao `GET`. */
export function precisaDeGet(resposta: Resposta): boolean {
  return 'erro' in resposta || resposta.status >= 400;
}

/** Cria o pedido com limite de tempo: site que não responde vira erro de rede, em vez de prender a conferência. */
export function criarPedir(cabecalhos: Record<string, string>, limiteMs: number) {
  return async (url: string, method: 'HEAD' | 'GET'): Promise<Resposta> => {
    try {
      const resposta = await fetch(url, { method, headers: cabecalhos, redirect: 'follow', signal: AbortSignal.timeout(limiteMs) });
      await resposta.body?.cancel();
      return { status: resposta.status };
    } catch (erro) {
      const causa = erro instanceof Error && erro.cause instanceof Error ? erro.cause : erro;
      return { erro: causa instanceof Error ? causa.message : String(causa) };
    }
  };
}

/** Pede a URL: `HEAD`, `GET` se o `HEAD` falhar e, se a rede cair, espera e tenta o `GET` mais uma vez. */
export async function conferirUrl(
  url: string,
  pedir: (url: string, metodo: 'HEAD' | 'GET') => Promise<Resposta>,
  esperar: () => Promise<void>,
): Promise<Resposta> {
  let resposta = await pedir(url, 'HEAD');
  if (precisaDeGet(resposta)) resposta = await pedir(url, 'GET');
  // Uma queda de rede passageira não pode acusar a fonte.
  if ('erro' in resposta) {
    await esperar();
    resposta = await pedir(url, 'GET');
  }
  return resposta;
}

export function classificar(resposta: Resposta): Situacao {
  if ('erro' in resposta) return 'quebrada';
  if (resposta.status === 404 || resposta.status === 410) return 'quebrada';
  return resposta.status >= 200 && resposta.status < 300 ? 'ok' : 'aviso';
}

/** Junta as respostas: cada linha diz o motivo, a URL e os roteiros que a citam. */
export function relatorio(conferidas: { fonte: FonteCitada; resposta: Resposta }[]): Relatorio {
  const saida: Relatorio = { ok: 0, avisos: [], quebradas: [] };
  for (const { fonte, resposta } of conferidas) {
    const situacao = classificar(resposta);
    if (situacao === 'ok') {
      saida.ok++;
      continue;
    }
    const motivo = 'erro' in resposta ? resposta.erro : `HTTP ${resposta.status}`;
    saida[situacao === 'aviso' ? 'avisos' : 'quebradas'].push(`${motivo} · ${fonte.url} (${fonte.roteiros.join(', ')})`);
  }
  return saida;
}
