import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE!);
const todayISO = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });

export async function POST() {
  const dateStr = todayISO();
  const { data: staged, error } = await supabase.from('staging_tips').select('*').eq('tip_date', dateStr).order('race_time_local').limit(4);
  if (error) return NextResponse.json({ ok:false, error:error.message }, { status:500 });

  const fallback = [
    { tip_date: dateStr, course:'Ffos Las', race_time_local:'18:25:00', horse:'Example One', reason:'Solid recent form', source:'manual' },
    { tip_date: dateStr, course:'Leicester', race_time_local:'16:55:00', horse:'Example Two', reason:'Well-handicapped', source:'manual' },
    { tip_date: dateStr, course:'Catterick', race_time_local:'15:10:00', horse:'Example Three', reason:'Trainer/jockey combo', source:'manual' },
    { tip_date: dateStr, course:'Ffos Las', race_time_local:'18:55:00', horse:'Example Four', reason:'Going suits', source:'manual' },
  ];
  const picks = (staged?.length ? staged : fallback).map(r => ({
    tip_date:r.tip_date, course:r.course, race_time_local:r.race_time_local,
    horse:r.horse, reason:r.reason ?? null, odds_decimal:r.odds_decimal ?? null, source:r.source ?? 'manual'
  }));

  const { error:delErr } = await supabase.from('tips').delete().eq('tip_date', dateStr);
  if (delErr) return NextResponse.json({ ok:false, error:delErr.message }, { status:500 });

  const { error:insErr } = await supabase.from('tips').insert(picks);
  if (insErr) return NextResponse.json({ ok:false, error:insErr.message }, { status:500 });

  return NextResponse.json({ ok:true, inserted:picks.length, date:dateStr });
}