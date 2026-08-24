export const runtime = 'edge';
import { NextResponse } from 'next/server';
import { createPixCharge } from '@/lib/efi';

export async function POST(req) {
  try {
    const { orderId, description } = await req.json();
    
    const charge = await createPixCharge({
      orderId: orderId || `REST_${Date.now()}`,
      amount: 4.99,
      description: description || 'Restauração Fotográfica NS Revive'
    }, process.env);

    return NextResponse.json(charge);
  } catch (error) {
    console.error('❌ Erro ao gerar PIX:', error.message);
    return NextResponse.json({ error: `Erro ao gerar cobrança: ${error.message}` }, { status: 500 });
  }
}
