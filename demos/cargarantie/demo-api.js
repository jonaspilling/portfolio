/* Demo-Modus für den Prototyp: ersetzt server.py und engine.py im Browser.
   Alle Fälle, Fahrgestellnummern und Händler sind ausgedacht. Es werden keine echten Daten gezeigt. */
(function () {
  'use strict';
  // fester Zufall, damit die Demo bei jedem Laden gleich aussieht
  let seed = 20261208;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
  const fmt = (x) => x.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const BAUTEILE = ['Turbolader', 'Wasserpumpe', 'Getriebe', 'Kupplung', 'Klimakompressor', 'Lichtmaschine', 'Anlasser',
    'Zahnriemen', 'Motorsteuergerät', 'Einspritzdüse', 'Hochdruckpumpe', 'AGR-Ventil', 'Ölpumpe', 'Querlenker', 'Stoßdämpfer',
    'Navigationseinheit', 'Lautsprecher', 'ZV-Motor', 'Sitzbelegungsmatte', 'Außenspiegel'];
  const MEDIAN = { Turbolader: 1450, Wasserpumpe: 420, Getriebe: 2900, Kupplung: 980, Klimakompressor: 870, Lichtmaschine: 610,
    Anlasser: 480, Zahnriemen: 690, Motorsteuergerät: 1150, Einspritzdüse: 380, Hochdruckpumpe: 1020, 'AGR-Ventil': 540,
    Ölpumpe: 590, Querlenker: 310, Stoßdämpfer: 360, Navigationseinheit: 820, Lautsprecher: 190, 'ZV-Motor': 240,
    Sitzbelegungsmatte: 330, Außenspiegel: 410 };
  const ZUBEHOER = ['Navigationseinheit', 'Lautsprecher'], FALSCH = ['ZV-Motor', 'Sitzbelegungsmatte'];

  const DEALERS = Array.from({ length: 42 }, () => String(int(100000, 999999)));
  const SHADY = DEALERS.slice(0, 6); // ein paar Händler fallen absichtlich auf

  const cases = [];
  const vins = Array.from({ length: 150 }, () => String(int(0, 999999)).padStart(6, '0'));
  for (let i = 0; i < 190; i++) {
    const hd = rnd() < .35 ? pick(SHADY) : pick(DEALERS);
    const vin = rnd() < .2 ? vins[int(0, 20)] : pick(vins);
    const bt = rnd() < .14 ? pick(ZUBEHOER.concat(FALSCH)) : pick(BAUTEILE.slice(0, 16));
    const med = MEDIAN[bt];
    const kat = [], why = [], parts = [];
    let eur = round(med * (0.8 + rnd() * 1.4));
    if (ZUBEHOER.includes(bt)) {
      const r = 1.5 + rnd() * 3; eur = round(med * r);
      parts.push(Math.min(90, 65 + r * 2)); kat.push('Nicht versichertes Bauteil / Zubehör');
      why.push(`Bauteil '${bt}' ist vermutlich nicht versichert (Zubehör/Komfortausstattung) und wurde mit ${fmt(eur)} € abgerechnet (${r.toFixed(1)}-fache des Bauteil-Medians)`);
    } else if (FALSCH.includes(bt)) {
      const mr = 3 + rnd() * 6, mat = round(med * .6 * mr); eur = round(mat + med * .5);
      parts.push(Math.min(90, 60 + mr)); kat.push('Bauteil vermutlich falsch zugeordnet / nicht versichert');
      why.push(`Bauteil '${bt}' mit Materialkosten von ${fmt(mat)} € (${mr.toFixed(1)}-fache des üblichen Einzelteilpreises von ${fmt(med * .6)} €) -> vermutlich nicht versichertes Teil oder Komplettmodul statt Einzelteil abgerechnet`);
    }
    const roll = rnd();
    if (roll < .32) {
      const lr = 3.6 + rnd() * 4, lohn = round(med * .4 * lr); eur = round(eur + lohn * .5);
      parts.push(Math.min(90, 55 + (lr - 3.5) * 4 + rnd() * 6)); kat.push('Überhöhte Lohnkosten');
      why.push(`Lohnkosten (${fmt(lohn)} €) betragen das ${lr.toFixed(1)}-fache des üblichen Arbeitswerts für '${bt}' (${fmt(med * .4)} €) -> Stundenvorgabe prüfen`);
    } else if (roll < .52) {
      const mr = 4 + rnd() * 5, mat = round(med * .6 * mr); eur = round(eur + mat * .4);
      parts.push(Math.min(90, 55 + (mr - 4) * 2)); kat.push('Materialpreis-Anomalie');
      why.push(`Materialkosten (${fmt(mat)} €) betragen das ${mr.toFixed(1)}-fache des Medians für Bauteil '${bt}' (${fmt(med * .6)} €)`);
    } else if (roll < .66) {
      const d = int(2, 4);
      parts.push(Math.min(55, 35 + (d - 2) * 8)); kat.push('Verdacht auf Doppelabrechnung');
      why.push(`Fahrgestell ${vin} weist ${d} getrennte Schadenfälle für dasselbe Bauteil '${bt}' auf`);
    } else if (roll < .76) {
      parts.push(Math.min(60, 40 + eur / 500)); kat.push('Phantom- / Pauschalabrechnung');
      why.push(`Forderung von ${fmt(eur)} € ohne Aufschlüsselung von Lohn- und Materialkosten`);
    } else if (roll < .86) {
      const diff = 2500 + rnd() * 4000, reg = Math.max(0, round(eur - diff * .3));
      parts.push(Math.min(55, 30 + (diff - 2500) / 300)); kat.push('Abrechnungsdiskrepanz');
      why.push(`Große Differenz zwischen Gesamtbetrag (${fmt(eur)} €) und Regulierungsbetrag (${fmt(reg)} €) [Diff: ${fmt(diff)} €]`);
    }
    if (rnd() < .3 || !kat.length) {
      const s = 50 + rnd() * 50;
      parts.push(s * .6); kat.push('Statistischer Mehrdimensional-Ausreißer');
      why.push(`Isolation Forest erkennt seltene Merkmalskombination (Anomalie-Score: ${s.toFixed(1)})`);
    }
    const top = Math.max(...parts), extra = parts.length > 1 ? 11 * (parts.length - 1) : 0;
    const score = Math.round(Math.min(99, top + extra));
    const d = new Date(2026, int(0, 9), int(1, 28));
    cases.push({ vin, gp: String(int(4000000, 4999999)), bt, hd, eur, score, kat: kat.join(' | '), why: why.join(' | '),
      date: d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) });
  }

  // Händler-Vergleich
  const fleetAvg = 1080, fleetFlr = 0.031;
  const dealers = DEALERS.map((id) => {
    const shady = SHADY.includes(id), n = int(40, 420), fl = cases.filter((c) => c.hd === id).length;
    const avg = round(fleetAvg * (shady ? 1.3 + rnd() * .6 : .7 + rnd() * .5), 0);
    const ratio = round(avg / fleetAvg), lratio = round(shady ? 1.4 + rnd() * .8 : .8 + rnd() * .4);
    const reps = shady ? Array.from({ length: int(1, 3) }, () => ({ bt: pick(BAUTEILE.slice(0, 16)), veh: int(2, 6), mx: int(2, 4) })) : [];
    const flags = [];
    if (reps.length) flags.push({ k: 'rep', t: `${reps.length} Bauteile wurden am selben Fahrzeug mehrfach repariert` });
    if (ratio >= 1.4) flags.push({ k: 'cost', t: `Ø Betrag je Position ${ratio.toLocaleString('de-DE')}× so hoch wie der Median aller Händler` });
    if (lratio >= 1.6) flags.push({ k: 'labor', t: `Lohnkosten ${lratio.toLocaleString('de-DE')}× über dem Median` });
    if (fl / n >= Math.max(3 * fleetFlr, .05)) flags.push({ k: 'susp', t: `Verdacht-Quote deutlich über allen Händlern` });
    return { id, n, avg, flr: round(fl / n, 4), fl, rep: reps.length, ratio, lratio, flags, reps, veh: Math.round(n * .7), eur: avg * n };
  });

  // Händler-Check nach Bauteil
  const bauteil_check = {};
  ['Turbolader', 'Getriebe', 'Klimakompressor', 'Hochdruckpumpe'].forEach((bt) => {
    const share = .03 + rnd() * .04;
    bauteil_check[bt] = { n: int(180, 900), share, dealers: SHADY.slice(0, int(2, 4)).map((id) => {
      const lift = round(2 + rnd() * 3, 1);
      return { id, c: int(6, 30), share: share * lift, lift, avg: round(MEDIAN[bt] * (1.1 + rnd() * .6), 0),
        fl: cases.filter((c) => c.hd === id && c.bt === bt).length, rep: int(0, 3) };
    }) };
  });

  const RESULT = { meta: { file: 'Demo-Report_2026.xlsx', schd: 12480 }, cases, dealers, bauteil_check,
    fleet: { dealers: DEALERS.length, avg: fleetAvg, flr: fleetFlr } };
  const CONFIG = { oberflaeche: { seitengroesse: 100, score_stufen: { kritisch: 85, erhoeht: 65 },
    auffaelligkeiten: { rep: 'Wiederholte Reparatur', cost: 'Hohe Kosten', labor: 'Hohe Lohnkosten', susp: 'Viele Verdachtsfälle', conc: 'Bauteil-Häufung' } } };

  let job = null; const FB = {};
  const json = (o, status = 200) => Promise.resolve(new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } }));
  const real = window.fetch.bind(window);
  window.fetch = function (url, opt = {}) {
    const p = String(url);
    if (!p.startsWith('/api/')) return real(url, opt);
    let body = {}; try { body = JSON.parse(opt.body || '{}'); } catch (e) { /* Datei-Upload */ }
    switch (p) {
      case '/api/files': return json([{ name: 'Demo-Report_2026.xlsx', mb: 4.2 }, { name: 'Demo-Report_Q3.xlsx', mb: 1.7 }]);
      case '/api/analyze': job = { file: body.name, t: Date.now() }; return json({ ok: true });
      case '/api/upload': job = { file: decodeURIComponent((opt.headers || {})['X-Filename'] || 'Upload.xlsx'), t: Date.now() }; return json({ ok: true });
      case '/api/status': {
        if (!job) return json({ status: 'idle' });
        const el = (Date.now() - job.t) / 1000;
        return json({ status: el > 2.6 ? 'done' : 'running', stage: el > 1.2 ? 'analyze' : 'read', elapsed: el, file: job.file });
      }
      case '/api/result': return json({ ...RESULT, meta: { ...RESULT.meta, file: job ? job.file : RESULT.meta.file } });
      case '/api/feedback':
        if (opt.method === 'POST') { if (body.verdict) FB[body.vin] = { v: body.verdict, n: body.note }; else delete FB[body.vin]; return json({ ok: true }); }
        return json(FB);
      case '/api/config': return json(CONFIG);
      case '/api/export': case '/api/export-dealers': return json({ error: 'In der Demo ist der Excel-Export ausgeschaltet' }, 400);
    }
    return json({ error: 'unbekannt' }, 404);
  };
})();
