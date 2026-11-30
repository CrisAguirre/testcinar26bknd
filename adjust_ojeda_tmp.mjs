process.loadEnvFile('.env');
const { default: mongoose } = await import('mongoose');
const { default: Grade } = await import('./src/models/Grade.js');

await mongoose.connect(process.env.MONGODB_URI);
const gradeId = '6b03c7c85f2a51beac40c8bd';
const grade = await Grade.findById(gradeId);
if (!grade) throw new Error('No se encontró la nota');

let examData = {};
try { examData = typeof grade.examData === 'string' ? JSON.parse(grade.examData) : (grade.examData || {}); } catch {}

const review = { ...(examData.dfdReview || {}) };
const notes = {
  '119': 'Fibonacci: 0,3 por entrega (consideración por ingreso a mitad del curso)',
  '109': 'Mayor de dos: 0,3 por entrega (consideración por ingreso a mitad del curso)',
  '101': 'Operaciones: 0,3 por entrega (consideración por ingreso a mitad del curso)',
  '113': 'Par/impar: 0,3 por entrega (consideración por ingreso a mitad del curso)',
  '102': 'Círculo: 0,3 por entrega (consideración por ingreso a mitad del curso)'
};
for (const id of Object.keys(notes)) review[id] = { ...(review[id] || {}), points: 0.3, notes: notes[id] };

const definitiveScore = 15 + 1.5;
const baseComments = String(grade.comments || '').replace(/\s*\|\s*DFD:.*$/s, '').trim();

grade.score = definitiveScore;
grade.max_score = 20;
grade.comments = `${baseComments} | DFD: 1.5/5 | Definitiva: ${definitiveScore}/20`;
grade.examData = JSON.stringify({
  ...examData,
  dfdReview: review,
  dfdScore: 1.5,
  definitiveScore,
  definitiveMax: 20,
  adjustedAt: new Date().toISOString(),
  adjustmentNote: '0,3 por cada ejercicio presentado (5 entregas) por ingreso a mitad del curso',
  reviewedBy: 'Docente Evaluador Cinar'
});

await grade.save();
console.log('OK', gradeId, 'score', grade.score, 'dfd', grade.examData ? 'guardado' : 'NO');
console.log('comentario:', grade.comments);
await mongoose.disconnect();
