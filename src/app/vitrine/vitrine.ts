import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { Metricas } from '../core/metricas';
import { Moldura } from '../palco/moldura';
import { Marmita } from '../demos/marmita/marmita';
import { CasaForte } from '../demos/casa-forte/casa-forte';
import { Orcaja } from '../demos/orcaja/orcaja';
import { Sorriso } from '../demos/sorriso/sorriso';
import { Agendai } from '../demos/agendai/agendai';
import { Caju } from '../demos/caju/caju';
import { SOLUCOES, Solucao } from './solucoes';

type Modo = 'resolvido' | 'antes';

/**
 * Vitrine: abas com as 6 soluções e o palco com o protótipo funcionando.
 * Abre sempre no "Resolvido"; o "Antes" só aparece se a pessoa tocar.
 * A aba escolhida vai para o endereço (#app, #agenda...) para dar para mandar o link certo.
 */
@Component({
  selector: 'app-vitrine',
  imports: [Moldura, Marmita, CasaForte, Orcaja, Sorriso, Agendai, Caju],
  templateUrl: './vitrine.html',
  styleUrl: './vitrine.scss',
})
export class Vitrine {
  private readonly metricas = inject(Metricas);
  protected readonly solucoes = SOLUCOES;
  protected readonly atual = signal<Solucao['id']>(idDoEndereco() ?? 'app');
  protected readonly modo = signal<Modo>('resolvido');
  protected readonly sel = computed(() => this.solucoes.find(s => s.id === this.atual())!);

  escolher(id: Solucao['id']) {
    this.atual.set(id);
    this.modo.set('resolvido');
    history.replaceState(null, '', `#${id}`);
    this.metricas.registrar('aba', id);
  }

  /** Um story ou link externo trocou o #: acompanha sem recarregar. */
  @HostListener('window:hashchange')
  seguirEndereco() {
    const id = idDoEndereco();
    if (id && id !== this.atual()) this.escolher(id);
  }

  verAntes() {
    this.modo.set('antes');
    this.metricas.registrar('antes', this.atual());
  }
}

/** Solução pedida no # do endereço (aceita os nomes antigos), ou null. */
function idDoEndereco(): Solucao['id'] | null {
  const apelidos: Record<string, Solucao['id']> = { marmita: 'app', gestor: 'sistema', saas: 'agenda', mvp: 'orcamento', catalogo: 'loja', atendimento: 'automacao' };
  const h = location.hash.replace('#', '');
  const id = apelidos[h] ?? h;
  return SOLUCOES.some(s => s.id === id) ? (id as Solucao['id']) : null;
}
