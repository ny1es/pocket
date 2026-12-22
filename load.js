/* Opens app.bin with a passcode typed once; the derived key stays in this browser. */
(async () => {
  const $ = id => document.getElementById(id), K = 'pocket-key', text = new TextEncoder();
  let bin; try { const r = await fetch('app.bin'); if (!r.ok) throw 0; bin = new Uint8Array(await r.arrayBuffer()); } catch (e) { $('lock').hidden = false; $('pm').textContent = 'Couldn\u2019t load. Check your connection and reopen.'; return; }
  const open = async raw => {
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin.slice(0, 12) }, key, bin.slice(12));
    return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  };
  const run = a => {
    const real = window.fetch.bind(window); window.fetch = (u, o) => u === 'foods.json' ? Promise.resolve(new Response(a.foods)) : real(u, o);
    document.title = a.title; document.querySelectorAll('style').forEach(s => s.remove());
    const s = document.createElement('style'); s.textContent = a.css; document.head.append(s); document.body.innerHTML = a.html;
    for (const j of a.js) { const e = document.createElement('script'); e.async = false; e.src = URL.createObjectURL(new Blob([j], { type: 'text/javascript' })); document.body.append(e); }
  };
  const saved = localStorage.getItem(K);
  if (saved) try { return run(await open(Uint8Array.from(atob(saved), c => c.charCodeAt(0)))); } catch (e) {}
  $('lock').hidden = false;
  $('lock').onsubmit = async ev => {
    ev.preventDefault(); $('pm').textContent = 'Checking\u2026';
    try {
      const base = await crypto.subtle.importKey('raw', text.encode($('pc').value.toLowerCase().replace(/[^a-z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']);
      const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode('pocket-v1-7d1e0c52b9'), iterations: 300000 }, base, 256));
      const a = await open(raw); localStorage.setItem(K, btoa(String.fromCharCode(...raw))); run(a);
    } catch (e) { $('pm').textContent = 'That passcode didn\u2019t work.'; }
  };
})();
