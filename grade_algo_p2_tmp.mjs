process.loadEnvFile('.env');
const { default: mongoose } = await import('mongoose');
const { default: Grade } = await import('./src/models/Grade.js');
await import('./src/models/User.js');
await mongoose.connect(process.env.MONGODB_URI);

const SUBJECT = 'Algoritmos - Parcial 2';
const apply = process.argv.includes('--apply');
const gs = await Grade.find({ subject: SUBJECT }).populate('student', 'full_name email').sort({ created_at: 1 });

const round2 = (n) => Math.round(n * 100) / 100;
const rows = [];
for (const g of gs) {
  let e = {};
  try { e = JSON.parse(g.examData || '{}'); } catch {}
  const qs = e.questions || [];
  const openQs = qs.filter(q => q.type === 'open');
  const dfdQs = qs.filter(q => q.type === 'dfd');
  if (openQs.length === 0) { console.log('SKIP (no open):', g._id); continue; }

  let openPoints = 0;
  for (const q of openQs) {
    const maxPts = Number.isFinite(Number(q.maxPoints)) && Number(q.maxPoints) > 0
      ? Number(q.maxPoints)
      : 0.5263157894736842;
    q.openScore = 4;
    q.openMaxScore = 5;
    q.points = round2((4 / 5) * maxPts);
    q.maxPoints = round2(maxPts);
    openPoints += q.points;
  }
  const dfdPoints = dfdQs.reduce((s, q) => s + (Number(q.points) || 0), 0);
  const mcPoints = Number(e.mcScore) || qs
    .filter(q => q.type !== 'open' && q.type !== 'dfd')
    .reduce((s, q) => s + (Number(q.points) || 0), 0);
  const total = round2(mcPoints + openPoints + dfdPoints);

  const dfd10 = dfdQs.find(q => Number(q.maxPoints) === 10);
  const dfd15 = dfdQs.find(q => Number(q.maxPoints) === 15);
  const suffix = `Revisado - Abiertas(0-5): ${round2(openPoints / 0.5263157894736842)}/20 | DFD: ${round2(Number(dfd10?.points) || 0)}/10 | Hanoi: ${round2(Number(dfd15?.points) || 0)}/15`;
  const base = String(g.comments || '').replace(/\s*\|\s*Revisado.*$/, '');
  const comments = `${base} | ${suffix}`;

  rows.push({
    grade: g,
    name: g.student?.full_name || '(sin alumno)',
    email: g.student?.email || '',
    attempt: e.attemptNumber,
    before: { score: g.score, max: g.max_score, comments: g.comments },
    after: { score: total, max: 35, comments },
    openPoints: round2(openPoints),
    dfdPoints: round2(dfdPoints),
    mcPoints: round2(mcPoints),
    examData: e
  });
}

for (const r of rows) {
  console.log(`\n${r.name} | ${r.email} | intento ${r.attempt} | ${r.grade._id}`);
  console.log(`  score: ${r.before.score}/${r.before.max} -> ${r.after.score}/35`);
  console.log(`  mc=${r.mcPoints} open=${r.openPoints} dfd=${r.dfdPoints}`);
  console.log(`  comments: ${r.after.comments}`);
}

console.log(`\nTOTAL grades to update: ${rows.length}`);

if (apply) {
  const { writeFileSync } = await import('node:fs');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `C:/Users/USUARIO/AppData/Local/Temp/opencode/algo-p2-open-before-${stamp}.json`;
  writeFileSync(backupPath, JSON.stringify(rows.map(r => ({ grade: r.grade.toObject() })), null, 2), 'utf8');
  for (const r of rows) {
    r.grade.score = r.after.score;
    r.grade.max_score = r.after.max;
    r.grade.comments = r.after.comments;
    r.grade.examData = JSON.stringify(r.examData);
    await r.grade.save();
  }
  console.log('Backup:', backupPath);
  console.log('UPDATED:', rows.length);
} else {
  console.log('\nDRY RUN. Add --apply to update.');
}

await mongoose.disconnect();
