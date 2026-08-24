export const runtime = 'edge';
import { NextResponse } from 'next/server';
import { getChargeStatus } from '@/lib/efi';

export async function POST(req) {
  try {
    const { pix } = await req.json();
    if (pix && Array.isArray(pix)) {
      for (const pagamento of pix) {
        const { txid, valor } = pagamento;
        console.log(`💰 Pagamento confirmado! TXID: ${txid} | Valor: R$ ${valor}`);
        
        const chargeStatus = await getChargeStatus(txid, process.env);
        if (chargeStatus && chargeStatus.status === 'CONCLUIDA') {
           console.log(`✅ O PIX ${txid} foi validado na Efí com sucesso.`);
           // TODO: Atualizar status do pedido no Firebase
        }
      }
    }
    
    // A Efí exige resposta 200 OK imediata
    return new NextResponse('OK', { status: 200 });
  } catch (error) {
    console.error('❌ Erro no Webhook Efí:', error.message);
    return NextResponse.json({ error: 'Erro interno no webhook' }, { status: 500 });
  }
}
