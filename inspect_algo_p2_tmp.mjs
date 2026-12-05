process.loadEnvFile('.env');
const { default: mongoose } = await import('mongoose');
const { default: Grade } = await import('./src/models/Grade.js');
await import('./src/models/User.js');
await mongoose.connect(process.env.MONGODB_URI);

const gs = await Grade.find({ subject: 'Algoritmos - Parcial 2' })
  .populate('student', 'full_name email')
  .sort({ created_at: 1 })
  .lean();

console.log('total grades:', gs.length);
for (const g of gs) {
  let e = {};
  try { e = JSON.parse(g.examData || '{}'); } catch {}
  const qs = e.questions || [];
  const mc = qs.filter(q => q.type === 'mc');
  const open = qs.filter(q => q.type === 'open' || q.type === 'dfd');
  const graded = open.filter(q => q.openScore !== null && q.openScore !== undefined).length;
  const name = g.student?.full_name || '(sin alumno)';
  const email = g.student?.email || '';
  console.log(`\n${name} | ${email}`);
  console.log(`  grade=${g._id} | score=${g.score}/${g.max_score} | period=${g.period} | created=${g.created_at?.toISOString()}`);
  console.log(`  attempt=${e.attemptNumber} | mcScore=${e.mcScore}/${e.mcTotal} | timeUsed=${e.timeUsed} | questions=${qs.length} (mc=${mc.length}, open=${open.length}, graded=${graded})`);
  console.log(`  types=${JSON.stringify(qs.reduce((a,q)=>{a[q.type]=(a[q.type]||0)+1;return a;},{}))}`);
  if (open.length) {
    console.log('  open detail:', open.map(q => `${q.id}:${q.type}:openScore=${q.openScore ?? 'null'}:openMax=${q.openMaxScore ?? 'null'}:points=${q.points ?? 'null'}:maxPoints=${q.maxPoints ?? 'null'}`).join(' | '));
  }
  console.log('  comments:', g.comments);
}
await mongoose.disconnect();
