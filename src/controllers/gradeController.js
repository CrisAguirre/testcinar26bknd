import Grade from '../models/Grade.js';
import User from '../models/User.js';
import { KNOWN_EXAM_SUBJECTS, isSubmissionAllowed, TALLER_ALGO_SUBJECT, isTallerAlgoOpen, ALGO_P1_SUBJECT, isAlgoP1Open, DW2P1_SUBJECT, isDW2P1Open, ALGO_P2_SUBJECT, DW2P2_SUBJECT, getP2Window } from '../config/schedule.js';
import { nowColombia } from '../config/timezone.js';
import { checkEnrollment } from './enrollmentController.js';

export function getCourseFromSubject(subject) {
  if (!subject) return null;
  const s = subject.toLowerCase();
  if (s.includes('desarrollo web 1')) return 'desarrollo-web-1';
  if (s.includes('desarrollo web 2')) return 'desarrollo-web-2';
  if (s.includes('algoritmia') || s.includes('taller') || s.includes('algoritmos')) return 'algoritmos';
  return null;
}

export function isExamSubject(subject) {
  if (!subject || typeof subject !== 'string') return false;
  return KNOWN_EXAM_SUBJECTS.has(subject) || getCourseFromSubject(subject) !== null;
}

// P2: espejo en servidor del bloqueo temporal de parciales/talleres.
// El redirect del frontend se salta con llamadas directas a la API;
// aquí se bloquea de verdad. Solo personal privilegiado.
// Se desactiva con EXAMS_LOCKED=false.
// Excepción: Taller 1 Algoritmos tiene ventana propia 06/10-07/10 23:59, no usa el flag global.
// Excepciones con ventana propia: Taller 1 y Parcial 1 de Algoritmos, y Parcial 1 DW2
// (evaluación habilitada del 19 al 21/10; preparación histórica hasta el 13/10).
export function examLockError(user, subject = null, submittedAtMs = null) {
  if (subject === TALLER_ALGO_SUBJECT) {
    const checkDate = submittedAtMs && Number.isFinite(submittedAtMs) ? new Date(submittedAtMs) : nowColombia();
    if (isTallerAlgoOpen(checkDate)) return null;
    if (user && ['admin', 'coordinator', 'teacher'].includes(user.role)) return null;
    return 'El Taller 1 de Algoritmos está fuera de horario (06/10 hasta 07/10 23:59)';
  }
  if (subject === ALGO_P1_SUBJECT) {
    const checkDate = submittedAtMs && Number.isFinite(submittedAtMs) ? new Date(submittedAtMs) : nowColombia();
    if (isAlgoP1Open(checkDate, user?.email)) return null;
    if (user && ['admin', 'coordinator', 'teacher'].includes(user.role)) return null;
    return 'El Parcial 1 de Algoritmos está fuera de horario (lunes 19 al miércoles 28/10, hasta medianoche)';
  }
  if (subject === DW2P1_SUBJECT) {
    const checkDate = submittedAtMs && Number.isFinite(submittedAtMs) ? new Date(submittedAtMs) : nowColombia();
    if (isDW2P1Open(checkDate, user?.email)) return null;
    if (user && ['admin', 'coordinator', 'teacher'].includes(user.role)) return null;
    return 'El Parcial 1 de DW2: preparación hasta el 13/10 y evaluación del 19 al 21/10 (hasta medianoche)';
  }
  if (subject === ALGO_P2_SUBJECT || subject === DW2P2_SUBJECT) {
    const checkDate = submittedAtMs && Number.isFinite(submittedAtMs) ? new Date(submittedAtMs) : nowColombia();
    const course = subject === ALGO_P2_SUBJECT ? 'algo' : 'dw2';
    const window = getP2Window(course, checkDate, user?.email);
    if (window.kind !== 'closed') return null;
    if (user && ['admin', 'coordinator', 'teacher'].includes(user.role)) return null;
    return window.label;
  }
  if (process.env.EXAMS_LOCKED === 'false') return null;
  if (user && ['admin', 'coordinator', 'teacher'].includes(user.role)) return null;
  return 'Exámenes bloqueados temporalmente: todavía no son las fechas';
}

export async function getAllGrades(req, res) {
  try {
    const { student, subject, period } = req.query;
    const filter = {};

    if (student) filter.student = student;
    if (subject) filter.subject = { $regex: subject, $options: 'i' };
    if (period) filter.period = period;

    const grades = await Grade.find(filter)
      .populate('student', 'username full_name email')
      .sort({ created_at: -1 });

    res.json(grades);
  } catch (error) {
    console.error('Error al obtener calificaciones:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export async function getGradeById(req, res) {
  try {
    const grade = await Grade.findById(req.params.id)
      .populate('student', 'username full_name email');

    if (!grade) {
      return res.status(404).json({ error: 'Calificación no encontrada' });
    }
    // P1: un estudiante solo puede ver sus propias notas; personal
    // privilegiado (admin/teacher/coordinator) puede ver cualquiera.
    const privileged = req.user && ['admin', 'teacher', 'coordinator'].includes(req.user.role);
    if (!privileged && String(grade.student?._id ?? grade.student) !== String(req.user.id)) {
      return res.status(403).json({ error: 'No tienes permisos para ver esta calificación' });
    }
    res.json(grade);
  } catch (error) {
    console.error('Error al obtener calificación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export async function createGrade(req, res) {
  try {
    const { student: student_id, subject, score, max_score, period, comments } = req.body;

    if (!student_id || !subject || score === undefined || !period) {
      return res.status(400).json({ error: 'student, subject, score y period son obligatorios' });
    }

    const student = await User.findById(student_id);
    if (!student) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const grade = await Grade.create({
      student: student_id,
      subject,
      score,
      max_score: max_score || 100,
      period,
      comments: comments || null
    });

    const populated = await grade.populate('student', 'username full_name email');

    res.status(201).json({ message: 'Calificación registrada exitosamente', grade: populated });
  } catch (error) {
    console.error('Error al crear calificación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export async function updateGrade(req, res) {
  try {
    const { subject, score, max_score, period, comments, examData } = req.body;

    const updateFields = { subject, score, max_score, period, comments };
    if (examData !== undefined) updateFields.examData = examData;

    const grade = await Grade.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    ).populate('student', 'username full_name email');

    if (!grade) {
      return res.status(404).json({ error: 'Calificación no encontrada' });
    }

    res.json({ message: 'Calificación actualizada exitosamente', grade });
  } catch (error) {
    console.error('Error al actualizar calificación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export async function deleteGrade(req, res) {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);
    if (!grade) {
      return res.status(404).json({ error: 'Calificación no encontrada' });
    }
    res.json({ message: 'Calificación eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar calificación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export async function getStudentGrades(req, res) {
  try {
    const grades = await Grade.find({ student: req.user.id })
      .populate('student', 'username full_name email')
      .sort({ created_at: -1 });

    res.json(grades);
  } catch (error) {
    console.error('Error al obtener calificaciones del estudiante:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export async function submitMyGrade(req, res) {
  try {
    const { subject, score, max_score, period, comments, examData, submittedAt } = req.body;

    if (!subject || score === undefined || !period) {
      return res.status(400).json({ error: 'subject, score y period son obligatorios' });
    }

    const user = await User.findById(req.user.id).select('email role');
    const isPrivileged = user && ['admin', 'coordinator', 'teacher'].includes(user.role);

    if (!isPrivileged && isExamSubject(subject)) {
      const lockReason = examLockError(user, subject, submittedAt);
      if (lockReason) {
        return res.status(403).json({ error: lockReason });
      }
    }

    if (!isPrivileged) {
      const course = getCourseFromSubject(subject);
      if (course) {
        const enrollment = await checkEnrollment(req.user.id, course);
        if (!enrollment.enrolled) {
          return res.status(403).json({ error: enrollment.reason || 'No estás inscrito en este curso' });
        }
        if (!enrollment.canPresent) {
          return res.status(403).json({ error: enrollment.reason || 'No tienes permisos para presentar en este curso' });
        }
      }
    }

    if (KNOWN_EXAM_SUBJECTS.has(subject) || subject === TALLER_ALGO_SUBJECT || subject === ALGO_P1_SUBJECT || subject === DW2P1_SUBJECT) {
      if (!isPrivileged) {
        const usedAttempts = await Grade.countDocuments({ student: req.user.id, subject });
        const decision = isSubmissionAllowed(subject, user.email, usedAttempts, submittedAt, nowColombia());
        if (!decision.allowed) {
          return res.status(403).json({ error: decision.reason || 'No es posible guardar esta evaluación en este momento' });
        }
      }
    }

    const grade = await Grade.create({
      student: req.user.id,
      subject,
      score,
      max_score: max_score || 100,
      period,
      comments: comments || null,
      examData: examData || null
    });

    const populated = await grade.populate('student', 'username full_name email');

    res.status(201).json({ message: 'Calificación registrada exitosamente', grade: populated });
  } catch (error) {
    console.error('Error al enviar calificación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export async function updateMyGrade(req, res) {
  try {
    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({ error: 'Calificación no encontrada' });
    }

    if (grade.student.toString() !== req.user.id) {
      return res.status(403).json({ error: 'No puedes modificar una calificación que no te pertenece' });
    }

    const { examData, score, max_score, comments, submittedAt } = req.body;
    const submittedAtMs = Number.isFinite(submittedAt) ? submittedAt : Date.now();

    if (isExamSubject(grade.subject)) {
      const user = await User.findById(req.user.id).select('email role');
      const lockReason = examLockError(user || { role: req.user.role }, grade.subject, submittedAtMs);
      if (lockReason) {
        return res.status(403).json({ error: lockReason });
      }
    }

    // Un intento reabierto (por ejemplo, el que se autoenvió al agotarse las
    // 2 horas) puede actualizar su nota al finalizar. Los intentos normales
    // siguen usando POST /grades/mine y no pueden reescribir su puntaje.
    let parsedExamData = null;
    try {
      parsedExamData = JSON.parse(grade.examData || 'null');
    } catch {
      parsedExamData = null;
    }
    const isReopened = grade.subject === ALGO_P1_SUBJECT && parsedExamData?.reopened === true;

    // Si el docente ya revisó los DFD y registró la nota definitiva, el
    // estudiante no puede volver a sobrescribirla (la ventana sigue abierta
    // hasta el 25/10, pero la revisión es posterior al envío).
    if (isReopened && parsedExamData?.reviewedAt) {
      return res.status(403).json({ error: 'Este intento ya fue calificado por el docente' });
    }

    if (score !== undefined || max_score !== undefined || comments !== undefined) {
      if (!isReopened) {
        return res.status(403).json({ error: 'Este intento no está reabierto para edición' });
      }
      if (score !== undefined) {
        if (typeof score !== 'number' || !Number.isFinite(score) || score < 0) {
          return res.status(400).json({ error: 'Puntaje inválido' });
        }
        grade.score = score;
      }
      if (max_score !== undefined) {
        if (typeof max_score !== 'number' || !Number.isFinite(max_score) || max_score <= 0 || max_score > 100) {
          return res.status(400).json({ error: 'Puntaje máximo inválido' });
        }
        grade.max_score = max_score;
      }
      if (grade.score > grade.max_score) {
        return res.status(400).json({ error: 'El puntaje no puede superar el máximo' });
      }
      if (comments !== undefined) {
        grade.comments = comments;
      }
    }

    if (examData !== undefined) {
      if (isReopened) {
        try {
          const parsed = typeof examData === 'string' ? JSON.parse(examData) : examData;
          // Se mantiene `reopened` para que un reintento idempotente (red
          // caída después de guardar) también sea aceptado. La ventana cierra
          // el 25/10 y el borrador se elimina al finalizar.
          parsed.reopened = true;
          parsed.finalizedAt = new Date().toISOString();
          grade.examData = JSON.stringify(parsed);
        } catch {
          grade.examData = examData;
        }
      } else {
        grade.examData = examData;
      }
    } else if (isReopened) {
      parsedExamData.finalizedAt = new Date().toISOString();
      grade.examData = JSON.stringify(parsedExamData);
    }

    await grade.save();

    const populated = await grade.populate('student', 'username full_name email');

    res.json({ message: 'Calificación actualizada exitosamente', grade: populated });
  } catch (error) {
    console.error('Error al actualizar calificación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}
