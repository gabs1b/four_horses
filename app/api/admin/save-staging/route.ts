import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE!);
const todayISO = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });

export async function POST(req: Request) {
  const key = req.headers.get('x-admin-key');
  if (key !== process.env.BASIC_ADMIN_PASSWORD) return NextResponse.json({ error:'Unauthorized' }, { status:401 });
  const { rows } = await req.json();
  if (!Array.isArray(rows) || rows.length !== 4) return NextResponse.json({ error:'Provide exactly 4 rows' }, { status:400 });

  const tip_date = todayISO();
  await supabase.from('staging_tips').delete().eq('tip_date', tip_date);

  const payload = rows.map((r:any) => ({
    tip_date,
    course:String(r.course||'').trim(),
    race_time_local:`${String(r.time||'00:00')}:00`,
    horse:String(r.horse||'').trim(),
    reason:r.reason?String(r.reason).trim():null,
    odds_decimal:r.odds?Number(r.odds):null,
    source:'manual'
  }));
  if (payload.some((p:any)=>!p.course || !p.horse || p.race_time_local.length!==8))
    return NextResponse.json({ error:'Missing course/horse/time' }, { status:400 });

  const { error } = await supabase.from('staging_tips').insert(payload);
  if (error) return NextResponse.json({ error:error.message }, { status:500 });
  return NextResponse.json({ ok:true, inserted:payload.length });
}