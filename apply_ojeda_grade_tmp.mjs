process.loadEnvFile('.env');
const { default: mongoose } = await import('mongoose');
const { default: Grade } = await import('./src/models/Grade.js');

await mongoose.connect(process.env.MONGODB_URI);

const gradeId = '6b03c7c85f2a51beac40c8bd';
const dfdReview = {
  '119': { points: 0, notes: 'Fibonacci: usa un Si en vez de ciclo, asignaciones con "=" inválidas y sin salida de la serie' },
  '109': { points: 0, notes: 'Mayor de dos: rama Si vacía, condición con "Num1"/"?" inválida y salidas como Leer' },
  '101': { points: 0, notes: 'Suma/resta/multiplicación/división calculadas, pero los resultados se pusieron como nodos Leer (sin Escribir)' },
  '113': { points: 0, notes: 'Condición num mod 2=0 planteada, pero las respuestas par/impar salen como Leer y el evaluador no resuelve mod' },
  '102': { points: 0, notes: 'Área y perímetro calculados correctamente con pi=3.1416, pero sin nodos de salida (usan Leer)' }
};

const grade = await Grade.findById(gradeId);
if (!grade) throw new Error('No se encontró la nota de Andrés Ojeda');

let examData = {};
try { examData = typeof grade.examData === 'string' ? JSON.parse(grade.examData) : (grade.examData || {}); } catch {}

const definitiveScore = Number(grade.score || 0) + 0;
const baseComments = String(grade.comments || '').replace(/\s*\|\s*DFD:.*$/s, '').trim();
grade.comments = `${baseComments} | DFD: 0/5 | Definitiva: ${definitiveScore}/20`;
grade.examData = JSON.stringify({
  ...examData,
  dfdReview,
  dfdScore: 0,
  definitiveScore,
  definitiveMax: 20,
  reviewedAt: new Date().toISOString(),
  reviewedBy: 'Docente Evaluador Cinar'
});
await grade.save();

console.log('Actualizado', gradeId, 'nota', grade.score, 'definitiva', definitiveScore, 'comentario', grade.comments);
await mongoose.disconnect();
