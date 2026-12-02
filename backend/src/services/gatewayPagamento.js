// Gateway de pagamento FAKE (simula um Stripe/Pagar.me). Aprova qualquer cartão
// de teste e cobra exatamente o valor que receber.
export async function cobrarCartao({ cartao, valor }) {
  await new Promise((r) => setTimeout(r, 300));
  const numero = String(cartao?.numero || '').replace(/\D/g, '');
  if (numero.length < 12) return { status: 'recusado', valorCobrado: 0 };
  return { status: 'aprovado', valorCobrado: Number(valor), id: `pay_${Date.now()}` };
}
