'use client';
import { useState } from 'react';

export default function Publish() {
  const [status, setStatus] = useState<string>('Idle');

  const go = async () => {
    setStatus('Publishing...');
    const res = await fetch('/api/generate-picks', { method: 'POST' });
    const j = await res.json();
    setStatus(res.ok ? `Done: inserted ${j.inserted}` : `Error: ${j.error}`);
  };

  return (
    <main style={{ maxWidth: 600, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Publish Today’s Picks</h1>
      <p>Tap to copy staging tips to the public page immediately.</p>
      <button onClick={go} style={{ padding: '10px 16px' }}>Publish Now</button>
      <p style={{ marginTop: 12 }}>{status}</p>
    </main>
  );
}