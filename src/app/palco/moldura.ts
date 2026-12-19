import { Component, input } from '@angular/core';

/** Moldura de navegador em volta de cada protótipo: endereço fictício e o selo "funcionando". */
@Component({
  selector: 'app-moldura',
  template: `
    <div class="barra">
      <i></i><i></i><i></i>
      <span class="url">{{ url() }}</span>
      <span class="vivo"><b></b> funcionando</span>
    </div>
    <ng-content />
  `,
  styles: `
    :host { display: block; background: var(--marinho); border-radius: 28px; overflow: hidden; box-shadow: 0 40px 80px -30px #000a; }
    .barra { display: flex; align-items: center; gap: 8px; padding: 14px 20px; background: #e8ecf3; }
    i { width: 11px; height: 11px; border-radius: 50%; background: #b7c0d1; flex-shrink: 0; }
    .url { margin-left: 12px; background: #dae0ea; color: #47526b; font-size: 13px; padding: 5px 14px; border-radius: 999px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .vivo { margin-left: auto; font-size: 13px; font-weight: 600; color: #47526b; display: flex; align-items: center; gap: 6px; white-space: nowrap; }
    .vivo b { width: 8px; height: 8px; border-radius: 50%; background: #2bb673; box-shadow: 0 0 0 4px #2bb67333; animation: pulsa 1.6s infinite; }
    @keyframes pulsa { 50% { box-shadow: 0 0 0 7px #2bb67311; } }
    @media (max-width: 575px) { .vivo { display: none; } }
  `,
})
export class Moldura {
  readonly url = input.required<string>();
}
