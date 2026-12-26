/**
 * Medição de uso com o GoatCounter (#4): sem cookie e sem dado pessoal.
 * O código fica vazio até a conta existir. Vazio, o site não pede nada a terceiros (ADR-003).
 * Para ligar, depois de criar a conta: 'douglasabnovato'.
 */
export const CODIGO_GOATCOUNTER: string = '';

const LOCAIS = ['localhost', '127.0.0.1', '[::1]', ''];

declare global {
  interface Window {
    goatcounter?: { count?: (dados: { path: string; title: string; event: boolean }) => void };
  }
}

/** Mede só com a conta criada e no site publicado: nunca em localhost nem em navegador automatizado. */
export function deveMedir(codigo = CODIGO_GOATCOUNTER, host = location.hostname, automatizado = navigator.webdriver): boolean {
  return codigo !== '' && !automatizado && !LOCAIS.includes(host);
}

/** Põe o script do GoatCounter na página, se for para medir. Ele conta a visita sozinho. */
export function ligarMedicao(codigo = CODIGO_GOATCOUNTER, host = location.hostname, automatizado = navigator.webdriver) {
  if (!deveMedir(codigo, host, automatizado)) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `https://${codigo}.goatcounter.com/count`;
  document.head.appendChild(script);
}

/** Conta um evento só pelo nome; o roteiro aberto não vai junto. Sem o script, não faz nada. */
export function contarEvento(nome: string) {
  try {
    window.goatcounter?.count?.({ path: nome, title: nome, event: true });
  } catch {
    /* a medição nunca atrapalha a gravação */
  }
}
