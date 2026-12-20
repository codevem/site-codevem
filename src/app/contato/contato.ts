import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { NgxMaskDirective } from 'ngx-mask';
import { Metricas } from '../core/metricas';
import { SOLUCOES } from '../vitrine/solucoes';
import { WHATSAPP_TEXTO, linkWhatsapp } from '../core/whatsapp';

type Estado = 'parado' | 'enviando' | 'enviado' | 'erro';

/** "Conte a dor": salva no banco e avisa a codevem por e-mail. */
@Component({
  selector: 'app-contato',
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, NgxMaskDirective],
  templateUrl: './contato.html',
  styleUrl: './contato.scss',
})
export class Contato {
  private readonly metricas = inject(Metricas);
  protected readonly solucoes = SOLUCOES;
  protected readonly estado = signal<Estado>('parado');
  protected readonly mensagemErro = signal('');
  protected readonly whatsappTexto = WHATSAPP_TEXTO;
  protected readonly whatsappDireto = linkWhatsapp('Olá, codevem! Vim pelo site e quero conversar sobre um projeto.');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    whatsapp: ['', [Validators.required, Validators.pattern(/^\d{10,11}$/)]],
    negocio: ['', Validators.maxLength(80)],
    solucao: [''],
    dor: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(1000)]],
    site: [''], // pega-robô, fica escondido
  });

  /** WhatsApp da codevem com o que a pessoa já escreveu, para quando o envio falhar. */
  protected whatsappPreenchido(): string {
    const v = this.form.getRawValue();
    const negocio = v.negocio ? ` (${v.negocio})` : '';
    return linkWhatsapp(`Olá, codevem! Sou ${v.nome}${negocio}.\n${v.dor}`);
  }

  /** Link de e-mail já preenchido, para quando o envio falhar. */
  protected mailto(): string {
    const v = this.form.getRawValue();
    const corpo = `Nome: ${v.nome}\nWhatsApp: ${v.whatsapp}\nNegócio: ${v.negocio}\n\n${v.dor}`;
    return `mailto:contato.codevem@gmail.com?subject=${encodeURIComponent('Contato pelo site')}&body=${encodeURIComponent(corpo)}`;
  }

  async enviar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.estado.set('enviando');
    this.mensagemErro.set('');
    try {
      const r = await fetch('/api/contato', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...this.form.getRawValue(), origem: this.metricas.origem() }),
      });
      const tipo = r.headers.get('content-type') ?? '';
      const dados = tipo.includes('application/json') ? await r.json() : null;
      if (r.ok && dados?.ok) {
        this.estado.set('enviado');
        return;
      }
      this.mensagemErro.set(r.status === 503 || !dados ? '' : (dados.erro ?? ''));
      this.estado.set('erro');
    } catch {
      this.estado.set('erro');
    }
  }
}
