import { Injectable } from '@angular/core';

const CHAVE_ORIGEM = 'codevem.origem';

/**
 * Métricas leves, sem cookie e sem dado pessoal.
 * - registrar(): conta o uso da vitrine em /api/eventos (falha em silêncio se não houver back-end).
 * - origem(): de onde a pessoa veio (utm_source do anúncio, ?ref= ou site anterior), guardada na sessão
 *   para o formulário de contato mandar junto.
 */
@Injectable({ providedIn: 'root' })
export class Metricas {
  constructor() {
    this.guardarOrigem();
  }

  registrar(tipo: 'aba' | 'antes' | 'story' | 'contato', alvo?: string) {
    const corpo = JSON.stringify(alvo ? { tipo, alvo } : { tipo });
    try {
      if (navigator.sendBeacon?.('/api/eventos', new Blob([corpo], { type: 'application/json' }))) return;
      void fetch('/api/eventos', { method: 'POST', body: corpo, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
    } catch {
      /* métrica nunca quebra a tela */
    }
  }

  origem(): string {
    try {
      return sessionStorage.getItem(CHAVE_ORIGEM) ?? 'direto';
    } catch {
      return 'direto';
    }
  }

  private guardarOrigem() {
    try {
      if (sessionStorage.getItem(CHAVE_ORIGEM)) return;
      const p = new URLSearchParams(location.search);
      const campanha = [p.get('utm_source'), p.get('utm_campaign')].filter(Boolean).join('/');
      let site = '';
      if (document.referrer) {
        const host = new URL(document.referrer).hostname;
        if (host !== location.hostname) site = host.replace(/^www\./, '');
      }
      const origem = (campanha || p.get('ref') || site || 'direto').slice(0, 60);
      sessionStorage.setItem(CHAVE_ORIGEM, origem);
    } catch {
      /* navegação privada sem sessionStorage: segue sem origem */
    }
  }
}
