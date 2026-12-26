import { afterEach, describe, expect, it, vi } from 'vitest';
import { classificar, conferirUrl, criarPedir, fontesDosRoteiros, precisaDeGet, relatorio, type Resposta } from './conferir-fontes';

// A conferência semanal das fontes (#58). Nenhum teste daqui usa a rede.
const roteiro = (...urls: string[]) =>
  `---\ntitulo: "Um roteiro"\nfontes:\n${urls.map((u) => `  - titulo: "Fonte"\n    url: ${u}\n`).join('')}---\n\n## Gancho · 0:00–0:30\n`;

describe('fontesDosRoteiros', () => {
  it('junta a mesma URL citada em dois roteiros e ignora o trecho depois de #', () => {
    const fontes = fontesDosRoteiros({
      'serie-a/um.md': roteiro('https://exemplo.test/a#parte', 'https://exemplo.test/b'),
      'serie-b\\dois.md': roteiro('https://exemplo.test/a'),
    });
    expect(fontes).toEqual([
      { url: 'https://exemplo.test/a', roteiros: ['um', 'dois'] },
      { url: 'https://exemplo.test/b', roteiros: ['um'] },
    ]);
  });

  it('não repete o roteiro que cita a mesma página duas vezes', () => {
    const [fonte] = fontesDosRoteiros({ 'um.md': roteiro('https://exemplo.test/a#1', 'https://exemplo.test/a#2') });
    expect(fonte.roteiros).toEqual(['um']);
  });

  it('lê arquivo com fim de linha do Windows e pula o modelo', () => {
    const fontes = fontesDosRoteiros({
      '_modelo.md': roteiro('https://exemplo.test/modelo'),
      'um.md': roteiro('https://exemplo.test/a').replace(/\n/g, '\r\n'),
    });
    expect(fontes.map((f) => f.url)).toEqual(['https://exemplo.test/a']);
  });

  it('acusa o roteiro sem fonte, em vez de passar sem conferir nada', () => {
    expect(() => fontesDosRoteiros({ 'serie/vazio.md': '---\ntitulo: "x"\n---\n' })).toThrow('serie/vazio.md: nenhuma fonte lida');
    expect(() => fontesDosRoteiros({ 'sem-cabecalho.md': '# oi' })).toThrow('nenhuma fonte lida');
  });
});

describe('classificar', () => {
  it.each([
    [200, 'ok'],
    [204, 'ok'],
    [404, 'quebrada'],
    [410, 'quebrada'],
    [401, 'aviso'],
    [403, 'aviso'],
    [429, 'aviso'],
    [500, 'aviso'],
    [503, 'aviso'],
  ] as const)('HTTP %i é %s', (status, situacao) => {
    expect(classificar({ status })).toBe(situacao);
  });

  it('erro de rede é fonte quebrada', () => {
    expect(classificar({ erro: 'getaddrinfo ENOTFOUND' })).toBe('quebrada');
  });
});

describe('precisaDeGet', () => {
  it('confirma com GET todo HEAD que falhou', () => {
    expect(precisaDeGet({ status: 200 })).toBe(false);
    expect(precisaDeGet({ status: 404 })).toBe(true);
    expect(precisaDeGet({ status: 405 })).toBe(true);
    expect(precisaDeGet({ erro: 'tempo esgotado' })).toBe(true);
  });
});

describe('relatorio', () => {
  it('separa as que abrem, os avisos e as quebradas, com o motivo e os roteiros', () => {
    const fonte = (url: string, ...roteiros: string[]) => ({ url, roteiros });
    expect(
      relatorio([
        { fonte: fonte('https://a.test', 'um'), resposta: { status: 200 } },
        { fonte: fonte('https://b.test', 'um'), resposta: { status: 403 } },
        { fonte: fonte('https://c.test', 'um', 'dois'), resposta: { status: 404 } },
        { fonte: fonte('https://d.test', 'dois'), resposta: { erro: 'tempo esgotado' } },
      ]),
    ).toEqual({
      ok: 1,
      avisos: ['HTTP 403 · https://b.test (um)'],
      quebradas: ['HTTP 404 · https://c.test (um, dois)', 'tempo esgotado · https://d.test (dois)'],
    });
  });
});

describe('criarPedir', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('desiste do site que nunca responde e devolve erro de rede', async () => {
    vi.stubGlobal('fetch', (_url: string, { signal }: RequestInit) =>
      new Promise((_, recusar) => signal?.addEventListener('abort', () => recusar(signal.reason))));
    const resposta = await criarPedir({}, 20)('https://exemplo.test/lento', 'GET');
    expect(resposta).toHaveProperty('erro');
    expect(classificar(resposta)).toBe('quebrada');
  }, 2_000);

  it('manda o método e os cabeçalhos e devolve só o status', async () => {
    const buscar = vi.fn().mockResolvedValue({ status: 403, body: null });
    vi.stubGlobal('fetch', buscar);
    expect(await criarPedir({ accept: 'text/html' }, 1_000)('https://exemplo.test/a', 'HEAD')).toEqual({ status: 403 });
    expect(buscar).toHaveBeenCalledWith('https://exemplo.test/a', expect.objectContaining({ method: 'HEAD', headers: { accept: 'text/html' }, redirect: 'follow' }));
  });

  it('mostra a causa da falha, e não só "fetch failed"', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed', { cause: new Error('getaddrinfo ENOTFOUND') })));
    expect(await criarPedir({}, 1_000)('https://exemplo.test/a', 'GET')).toEqual({ erro: 'getaddrinfo ENOTFOUND' });
  });
});

describe('conferirUrl', () => {
  const queda = { erro: 'fetch failed' };
  /** Devolve as respostas na ordem e anota cada pedido e cada espera. */
  const conferir = async (...respostas: Resposta[]) => {
    const passos: string[] = [];
    const final = await conferirUrl(
      'https://exemplo.test/a',
      async (_url, metodo) => {
        passos.push(metodo);
        return respostas.shift()!;
      },
      async () => {
        passos.push('espera');
      },
    );
    return { final, passos };
  };

  it('para no HEAD quando a página abre', async () => {
    expect(await conferir({ status: 200 })).toEqual({ final: { status: 200 }, passos: ['HEAD'] });
  });

  it('confirma com GET o HEAD recusado, sem esperar', async () => {
    expect(await conferir({ status: 405 }, { status: 200 })).toEqual({ final: { status: 200 }, passos: ['HEAD', 'GET'] });
    expect(await conferir({ status: 404 }, { status: 404 })).toEqual({ final: { status: 404 }, passos: ['HEAD', 'GET'] });
  });

  it('depois de uma queda de rede, espera e tenta mais uma vez', async () => {
    expect(await conferir(queda, queda, { status: 200 })).toEqual({ final: { status: 200 }, passos: ['HEAD', 'GET', 'espera', 'GET'] });
  });

  it('acusa a fonte se a rede cair de novo, sem tentar para sempre', async () => {
    expect(await conferir(queda, queda, queda)).toEqual({ final: queda, passos: ['HEAD', 'GET', 'espera', 'GET'] });
  });
});
