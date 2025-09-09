import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

// helper: format today’s date in Europe/London timezone
const todayISO = () =>
  new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });

export default async function Today() {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE!
  );

  const { data, error } = await supabase
    .from('tips')
    .select('*')
    .eq('tip_date', todayISO())
    .order('race_time_local');

  return (
    <main style={{ maxWidth: 760, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Today’s Four Horses</h1>
      <p style={{ opacity: 0.7, marginTop: -8 }}>
        Updated each morning (Europe/London).
      </p>

      {error && <p>Could not load tips.</p>}
      {(!data || data.length === 0) && <p>No picks yet. Check after 08:30.</p>}

      {data?.map((t: any) => (
        <article
          key={`${t.course}-${t.race_time_local}-${t.horse}`}
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            padding: 16,
            margin: '12px 0'
          }}
        >
          <h3 style={{ margin: 0 }}>{t.horse}</h3>
          <p style={{ margin: '6px 0' }}>
            {t.course} — {t.race_time_local.slice(0, 5)}
          </p>
          {t.odds_decimal && (
            <p style={{ margin: '6px 0' }}>
              Odds: {Number(t.odds_decimal).toFixed(2)}
            </p>
          )}
          {t.reason && <p style={{ margin: '6px 0' }}>{t.reason}</p>}
        </article>
      ))}

      <footer style={{ marginTop: 24, fontSize: 12, opacity: 0.7 }}>
        18+ | Please gamble responsibly. Informational only.
      </footer>
    </main>
  );
}