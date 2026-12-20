// WhatsApp da codevem (número público da empresa).
export const WHATSAPP_NUMERO = '5534984064869';
export const WHATSAPP_TEXTO = '(34) 98406-4869';

/** Link do WhatsApp da codevem, com mensagem já escrita se houver. */
export function linkWhatsapp(mensagem?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMERO}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}
