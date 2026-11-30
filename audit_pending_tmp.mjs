process.loadEnvFile('.env');
import fs from 'node:fs/promises';
const { default: mongoose } = await import('mongoose');
const { default: Grade } = await import('./src/models/Grade.js');
const { default: DfdSubmission } = await import('./src/models/DfdSubmission.js');
const { default: User } = await import('./src/models/User.js');

await mongoose.connect(process.env.MONGODB_URI);
const users = await User.find({}, { full_name: 1, email: 1 });
const userMap = new Map(users.map((u) => [String(u._id), u]));

const subjects = ['Algoritmos - Parcial 1', 'Desarrollo Web 2 - Parcial 1'];
const grades = await Grade.find({ subject: { $in: subjects } }).sort({ subject: 1, createdAt: 1 });

console.log('=== ABIERTAS PENDIENTES (P1 Algoritmos / P1 DW2) ===');
let pendingOpen = 0;
for (const g of grades) {
  let e = {};
  try { e = typeof g.examData === 'string' ? JSON.parse(g.examData) : (g.examData || {}); } catch {}
  const qs = Array.isArray(e.questions) ? e.questions : [];
  const open = qs.filter((q) => q && q.type === 'open');
  const pending = open.filter((q) => q.openScore === null || q.openScore === undefined);
  const reviewedComment = /revisad/i.test(String(g.comments || ''));
  if (open.length) {
    const u = userMap.get(String(g.student));
    console.log([
      g.subject, u?.full_name || String(g.student), g._id.toString(),
      `abiertas=${open.length}`, `pendientes=${pending.length}`,
      `comentarioRevisado=${reviewedComment}`,
      `ids=${pending.map((q) => q.id).join(',')}`
    ].join(' | '));
    pendingOpen += pending.length;
  }
}
console.log('TOTAL ABIERTAS PENDIENTES:', pendingOpen);

console.log('\n=== PRÁCTICAS DFD SIN dfdReview / definitiveScore ===');
const algoGrades = await Grade.find({ subject: 'Algoritmos - Parcial 1' });
for (const g of algoGrades) {
  let e = {};
  try { e = typeof g.examData === 'string' ? JSON.parse(g.examData) : (g.examData || {}); } catch {}
  if (!(e.dfdReview || e.definitiveScore || e.reviewedAt)) {
    const u = userMap.get(String(g.student));
    console.log(g._id.toString(), u?.full_name, `nota=${g.score}/${g.max_score}`);
  }
}

console.log('\n=== ARCHIVOS DFD DE ANDRÉS OJEDA ===');
const ojeda = await User.findOne({ email: 'g.ojeda@cinar.edu.co' });
const subs = await DfdSubmission.find({ student: ojeda._id, examType: 'parcial-1' }).sort({ questionId: 1 });
const outDir = 'C:/Users/USUARIO/AppData/Local/Temp/opencode/ojeda-dfd';
await fs.mkdir(outDir, { recursive: true });
for (const s of subs) {
  const name = `q${s.questionId}_${String(s.originalFileName || 'archivo').replace(/[^a-zA-Z0-9._-]+/g, '_')}`;
  await fs.writeFile(`${outDir}/${name}`, s.fileData);
  console.log(name, s.fileData.length, 'bytes');
}
console.log('DIR', outDir);

await mongoose.disconnect();
