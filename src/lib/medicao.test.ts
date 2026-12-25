import { afterEach, describe, expect, it, vi } from 'vitest';
import { CODIGO_GOATCOUNTER, contarEvento, deveMedir, ligarMedicao } from './medicao';

const scripts = () => document.querySelectorAll<HTMLScriptElement>('script[data-goatcounter]');

afterEach(() => {
  scripts().forEach((s) => s.remove());
  delete window.goatcounter;
});

describe('medição de uso (#4)', () => {
  it('sem o código da conta, não mede nem no site publicado', () => {
    expect(deveMedir('', 'douglasabnovato.github.io', false)).toBe(false);
    ligarMedicao('', 'douglasabnovato.github.io', false);
    expect(scripts()).toHaveLength(0);
  });

  it.each(['localhost', '127.0.0.1', '[::1]', ''])('com o código, não mede em "%s"', (host) => {
    ligarMedicao('conta', host, false);
    expect(scripts()).toHaveLength(0);
  });

  it('com o código, não mede em navegador automatizado', () => {
    ligarMedicao('conta', 'douglasabnovato.github.io', true);
    expect(scripts()).toHaveLength(0);
  });

  it('com o código e no site publicado, carrega o script da conta uma vez', () => {
    ligarMedicao('conta', 'douglasabnovato.github.io', false);
    expect(scripts()).toHaveLength(1);
    expect(scripts()[0].src).toBe('https://gc.zgo.at/count.js');
    expect(scripts()[0].dataset.goatcounter).toBe('https://conta.goatcounter.com/count');
  });

  it('o código é vazio ou o do portfólio', () => {
    expect(['', 'douglasabnovato']).toContain(CODIGO_GOATCOUNTER);
  });

  it('o evento leva só o nome, e não quebra sem o script nem com o script em erro', () => {
    expect(() => contarEvento('abriu-gravacao')).not.toThrow();
    const count = vi.fn();
    window.goatcounter = { count };
    contarEvento('abriu-gravacao');
    expect(count).toHaveBeenCalledExactlyOnceWith({ path: 'abriu-gravacao', title: 'abriu-gravacao', event: true });
    window.goatcounter = { count: () => { throw new Error('bloqueado'); } };
    expect(() => contarEvento('abriu-gravacao')).not.toThrow();
  });
});
