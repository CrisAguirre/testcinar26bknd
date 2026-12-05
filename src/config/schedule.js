import { nowColombia } from './timezone.js';

export const EXAM_SUBJECTS = {
  PARCIAL1: 'Desarrollo Web 1 - Parcial 1',
  PARCIAL2: 'Desarrollo Web 1 - Parcial 2',
  TALLER: 'Desarrollo Web 1 - Taller Algoritmia',
  ALGO_P2: 'Algoritmos - Parcial 2',
  DW2_P2: 'Desarrollo Web 2 - Parcial 2'
};

export const KNOWN_EXAM_SUBJECTS = new Set(Object.values(EXAM_SUBJECTS));

// Taller 1 Algoritmos: 06/10 14:00 hasta 07/10 23:59:59 hora Colombia (incluye horario extra).
// Se valida contra submittedAt para no perder intentos hechos en ventana pero sincronizados después.
export const TALLER_ALGO_SUBJECT = 'Algoritmos - Taller 1';
export const TALLER_ALGO_OPEN = new Date('2026-10-06T14:00:00-05:00');
export const TALLER_ALGO_CLOSE = new Date('2026-10-07T23:59:59-05:00');
export const TALLER_ALGO_MAX_ATTEMPTS = 2;

export function isTallerAlgoOpen(checkDate = nowColombia()) {
  const ms = checkDate instanceof Date ? checkDate.getTime() : checkDate;
  return ms >= TALLER_ALGO_OPEN.getTime() && ms <= TALLER_ALGO_CLOSE.getTime();
}

// Parcial 1 Algoritmos: lunes 19 al miércoles 28 de octubre de 2026, hasta medianoche (hora Colombia).
// 2 intentos (Preparación + Evaluación). 20 preguntas: 15 teóricas + 5 prácticas DFD (.dfd).
// Se valida contra submittedAt para no perder intentos hechos en ventana pero sincronizados después.
// Ampliación 21/10: cierre pasa del 20/10 al domingo 25/10 23:59:59.
// Ampliación 24/10: cierre pasa del 25/10 al miércoles 28/10 23:59:59.
export const ALGO_P1_SUBJECT = 'Algoritmos - Parcial 1';
export const ALGO_P1_OPEN = new Date('2026-10-19T00:00:00-05:00');
export const ALGO_P1_CLOSE = new Date('2026-10-28T23:59:59-05:00');
export const ALGO_P1_MAX_ATTEMPTS = 2;
export const ALGO_P1_DURATION_SECONDS = 120 * 60; // 2 horas por intento

export function isAlgoP1Open(checkDate = nowColombia(), userEmail = '') {
  const ms = checkDate instanceof Date ? checkDate.getTime() : checkDate;
  const override = getAlgoP1Override(userEmail);
  if (override) {
    return ms >= override.open && ms <= override.close;
  }
  return ms >= ALGO_P1_OPEN.getTime() && ms <= ALGO_P1_CLOSE.getTime();
}

// Parcial 1 DW2: Preparación (2 intentos, histórica del 08/10 al 13/10 23:59)
// + Evaluación (2 intentos, habilitada del 19/10 al 21/10 a medianoche). Hora Colombia.
// 20 preguntas (10 Arquitectura TrueX + 10 Svelte) del banco de 50.
export const DW2P1_SUBJECT = 'Desarrollo Web 2 - Parcial 1';
export const DW2P1_PREP_OPEN = new Date('2026-10-08T00:00:00-05:00');
export const DW2P1_PREP_CLOSE = new Date('2026-10-13T23:59:59-05:00');
export const DW2P1_OPEN = new Date('2026-10-19T00:00:00-05:00');
export const DW2P1_CLOSE = new Date('2026-10-21T23:59:59-05:00');
export const DW2P1_MAX_ATTEMPTS = 4;
export const DW2P1_PREP_MAX = 2;

export function isDW2P1Open(checkDate = nowColombia(), userEmail = '') {
  const ms = checkDate instanceof Date ? checkDate.getTime() : checkDate;
  const override = getDW2P1Override(userEmail);
  if (override) {
    return ms >= override.open && ms <= override.close;
  }
  return ms >= DW2P1_PREP_OPEN.getTime() && ms <= DW2P1_CLOSE.getTime();
}

function isDW2P1Prep(checkMs) {
  return checkMs >= DW2P1_PREP_OPEN.getTime() && checkMs <= DW2P1_PREP_CLOSE.getTime();
}

function isDW2P1Eval(checkMs, userEmail = '') {
  const override = getDW2P1Override(userEmail);
  if (override) {
    return checkMs >= override.open && checkMs <= override.close;
  }
  return checkMs >= DW2P1_OPEN.getTime() && checkMs <= DW2P1_CLOSE.getTime();
}

// Parcial 2 — Algoritmos
// Simulacro: lunes 30/11 08:00 hasta el inicio del parcial, martes 01/12 18:30.
// Evaluación: martes 01/12 desde 18:30 hasta medianoche (sin corte a las 20:30).
// 20 preguntas: 19 teóricas + 1 ejercicio práctico DFD. 1 simulacro + 1 evaluación.
export const ALGO_P2_SUBJECT = EXAM_SUBJECTS.ALGO_P2;
export const ALGO_P2_PREP_OPEN = new Date('2026-11-30T08:00:00-05:00');
export const ALGO_P2_PREP_CLOSE = new Date('2026-12-01T18:30:00-05:00');
export const ALGO_P2_EVAL_START = new Date('2026-12-01T18:30:00-05:00');
export const ALGO_P2_EVAL_END = new Date('2026-12-01T23:59:59-05:00');
export const ALGO_P2_MAX_SIMULACROS = 1;
export const ALGO_P2_MAX_EVALUACIONES = 1;
export const ALGO_P2_MAX_TOTAL = ALGO_P2_MAX_SIMULACROS + ALGO_P2_MAX_EVALUACIONES;

// Parcial 2 — Desarrollo Web 2
// Simulacro: martes 01/12 08:00 hasta las 18:30 de ese mismo día.
// Evaluación: miércoles 02/12 18:30 - 20:30 (120 min, hora Colombia).
// 30 preguntas teóricas (4 tipos), sin ejercicio práctico. 1 simulacro + 1 evaluación.
export const DW2P2_SUBJECT = EXAM_SUBJECTS.DW2_P2;
export const DW2P2_PREP_OPEN = new Date('2026-12-01T08:00:00-05:00');
export const DW2P2_PREP_CLOSE = new Date('2026-12-02T18:30:00-05:00');
export const DW2P2_EVAL_START = new Date('2026-12-02T18:30:00-05:00');
export const DW2P2_EVAL_END = new Date('2026-12-02T20:30:00-05:00');
export const DW2P2_MAX_SIMULACROS = 1;
export const DW2P2_MAX_EVALUACIONES = 1;
export const DW2P2_MAX_TOTAL = DW2P2_MAX_SIMULACROS + DW2P2_MAX_EVALUACIONES;

const P2_CONFIGS = {
  [ALGO_P2_SUBJECT]: {
    key: 'algoP2',
    prepOpen: ALGO_P2_PREP_OPEN,
    prepClose: ALGO_P2_PREP_CLOSE,
    evalStart: ALGO_P2_EVAL_START,
    evalEnd: ALGO_P2_EVAL_END,
    maxSimulacros: ALGO_P2_MAX_SIMULACROS,
    maxEvaluaciones: ALGO_P2_MAX_EVALUACIONES,
    name: 'Parcial 2 de Algoritmos'
  },
  [DW2P2_SUBJECT]: {
    key: 'dw2P2',
    prepOpen: DW2P2_PREP_OPEN,
    prepClose: DW2P2_PREP_CLOSE,
    evalStart: DW2P2_EVAL_START,
    evalEnd: DW2P2_EVAL_END,
    maxSimulacros: DW2P2_MAX_SIMULACROS,
    maxEvaluaciones: DW2P2_MAX_EVALUACIONES,
    name: 'Parcial 2 de Desarrollo Web 2'
  }
};

// Parcial 2 — Desarrollo Web 1
// 3 simulacros + 1 evaluación.
// Simulacros: desde el 15 de agosto hasta el inicio de la evaluación (19 ago 18:45).
// Evaluación: 19 de agosto 18:45 - 20:00 (hora Colombia).
export const PARCIAL2_SIMULACRO_START = new Date(2026, 7, 15, 0, 0);
export const PARCIAL2_EVAL_START = new Date(2026, 7, 19, 18, 45);
export const PARCIAL2_EVAL_END = new Date(2026, 7, 19, 20, 0);

export const PARCIAL2_MAX_SIMULACROS = 3;
export const PARCIAL2_MAX_EVALUACIONES = 1;
export const PARCIAL2_MAX_TOTAL = PARCIAL2_MAX_SIMULACROS + PARCIAL2_MAX_EVALUACIONES;

// Extensiones por estudiante (email -> config).
// Taller 1 (Taller de Algoritmia) habilitado para Diego Azain hasta el
// miércoles 19 de agosto de 2026 a las 4:00 PM hora Colombia.
// Parcial 2 habilitado para Harold Esteban Quiroz Álvarez desde el
// sábado 22 hasta el jueves 27 de agosto de 2026, 11:59 PM hora Colombia
// (3 simulacros + 1 evaluación).
// Habilitación Parcial 1 Algoritmos para Andrés Ojeda:
// desde el 14/11 hasta el domingo 22 de noviembre de 2026 a medianoche (hora Colombia).
// Habilitación Parcial 1 DW2 para Harold Quiroz:
// desde el 14/11 hasta el domingo 22 de noviembre de 2026 a medianoche (hora Colombia).
export const STUDENT_OVERRIDES = {
  'd.azain@cinar.edu.co': {
    tallerDeadline: new Date(2026, 7, 19, 16, 0),
    tallerMaxAttempts: 2,
    // DW2 P2: dos intentos habilitados hasta el 03/12/2026 a medianoche.
    dw2P2BothOpen: new Date('2026-12-02T00:00:00-05:00'),
    dw2P2BothClose: new Date('2026-12-03T23:59:59-05:00'),
    dw2P2MaxAttempts: 2
  },
  'h.quiroz@cinar.edu.co': {
    parcial2SimulacroStart: new Date(2026, 7, 22, 0, 0),
    parcial2EvalStart: new Date(2026, 7, 22, 0, 0),
    parcial2EvalEnd: new Date(2026, 7, 27, 23, 59),
    // DW2 P1: un intento adicional solo hasta el 04/12/2026 a medianoche.
    dw2P1Open: new Date('2026-12-03T00:00:00-05:00'),
    dw2P1Close: new Date('2026-12-04T23:59:59-05:00'),
    dw2P1MaxAttempts: 1,
    // DW2 P2: dos intentos habilitados hasta el 03/12/2026 a medianoche.
    dw2P2BothOpen: new Date('2026-12-02T00:00:00-05:00'),
    dw2P2BothClose: new Date('2026-12-03T23:59:59-05:00'),
    dw2P2MaxAttempts: 2
  },
  'g.ojeda@cinar.edu.co': {
    algoP1Open: new Date('2026-11-14T00:00:00-05:00'),
    algoP1Close: new Date('2026-11-22T23:59:59-05:00'),
    algoP1MaxAttempts: 2,
    // P2: ventana extendida hasta el 02/12 a medianoche para terminar el DFD
    // desde el computador sin perder el intento.
    algoP2EvalStart: new Date('2026-12-01T18:30:00-05:00'),
    algoP2EvalEnd: new Date('2026-12-02T23:59:59-05:00'),
    algoP2MaxAttempts: 2
  },
  // Habilitación anticipada del simulacro del Parcial 2 de Algoritmos (desde el 29/11/2026).
  // Solo ellos dos; la evaluación permanece en la ventana general (02/12 18:30-20:30).
  'algo5@cinar.edu.co': {
    algoP2PrepOpen: new Date('2026-11-29T00:00:00-05:00')
  },
  'algo10@cinar.edu.co': {
    algoP2PrepOpen: new Date('2026-11-29T00:00:00-05:00')
  },
  // David Santiago Erazo: simulacro Y evaluación habilitados desde ya hasta
  // el martes 01/12/2026 a medianoche (hora Colombia).
  'algo11@cinar.edu.co': {
    algoP2BothOpen: new Date('2026-11-30T00:00:00-05:00'),
    algoP2BothClose: new Date('2026-12-01T23:59:59-05:00'),
    algoP2MaxAttempts: 2
  },
  // DEMO 2: simulacro Y evaluación de DW2 P2 habilitados desde ya hasta el
  // martes 01/12/2026 a medianoche (hora Colombia), para pruebas manuales.
  'demo2@cinar.edu.co': {
    dw2P2BothOpen: new Date('2026-11-30T00:00:00-05:00'),
    dw2P2BothClose: new Date('2026-12-01T23:59:59-05:00'),
    dw2P2MaxAttempts: 2
  },
  // Habilitación especial de Algoritmos P2 hasta el domingo 06/12/2026 a medianoche
  // (hora Colombia): Verónica (sin intentos), Iván (2 intentos) y Julián (2 intentos).
  'algo3@cinar.edu.co': {
    algoP2BothOpen: new Date('2026-12-03T00:00:00-05:00'),
    algoP2BothClose: new Date('2026-12-06T23:59:59-05:00'),
    algoP2MaxAttempts: 3
  },
  'algo1@cinar.edu.co': {
    algoP2BothOpen: new Date('2026-12-03T00:00:00-05:00'),
    algoP2BothClose: new Date('2026-12-06T23:59:59-05:00'),
    algoP2MaxAttempts: 1
  },
  'jd.reina@cinar.edu.co': {
    algoP2BothOpen: new Date('2026-12-05T00:00:00-05:00'),
    algoP2BothClose: new Date('2026-12-06T23:59:59-05:00'),
    algoP2MaxAttempts: 3
  }
};

export function getAlgoP1Override(email) {
  const key = (email || '').toLowerCase();
  const override = STUDENT_OVERRIDES[key];
  if (!override || !override.algoP1Close) return null;
  return {
    email: key,
    open: (override.algoP1Open || ALGO_P1_OPEN).getTime(),
    close: override.algoP1Close.getTime(),
    maxAttempts: override.algoP1MaxAttempts || ALGO_P1_MAX_ATTEMPTS
  };
}

export function getDW2P1Override(email) {
  const key = (email || '').toLowerCase();
  const override = STUDENT_OVERRIDES[key];
  if (!override || !override.dw2P1Close) return null;
  return {
    email: key,
    open: (override.dw2P1Open || DW2P1_OPEN).getTime(),
    close: override.dw2P1Close.getTime(),
    maxAttempts: override.dw2P1MaxAttempts || DW2P1_MAX_ATTEMPTS
  };
}

export function getParcial2Override(email) {
  const key = (email || '').toLowerCase();
  const override = STUDENT_OVERRIDES[key];
  if (!override || !override.parcial2EvalEnd) return null;
  return {
    email: key,
    simulacroStart: (override.parcial2SimulacroStart || PARCIAL2_SIMULACRO_START).getTime(),
    evalStart: (override.parcial2EvalStart || PARCIAL2_EVAL_START).getTime(),
    evalEnd: override.parcial2EvalEnd.getTime()
  };
}

export function getParcial2Window(now = nowColombia(), userEmail = '') {
  const override = getParcial2Override(userEmail);
  const simStartMs = override ? override.simulacroStart : PARCIAL2_SIMULACRO_START.getTime();
  const evalStartMs = override ? override.evalStart : PARCIAL2_EVAL_START.getTime();
  const evalEndMs = override ? override.evalEnd : PARCIAL2_EVAL_END.getTime();
  const nowMs = now instanceof Date ? now.getTime() : now;

  if (nowMs < simStartMs) {
    return {
      kind: 'closed',
      label: 'El Parcial 2 aún no está habilitado',
      maxAttempts: 0,
      simStart: simStartMs,
      evalStart: evalStartMs,
      evalEnd: evalEndMs,
      maxSimulacros: PARCIAL2_MAX_SIMULACROS,
      maxEvaluaciones: PARCIAL2_MAX_EVALUACIONES
    };
  }
  if (nowMs < evalStartMs) {
    return {
      kind: 'simulacro',
      label: 'Simulacros (hasta las 18:45)',
      maxAttempts: PARCIAL2_MAX_SIMULACROS,
      simStart: simStartMs,
      evalStart: evalStartMs,
      evalEnd: evalEndMs,
      maxSimulacros: PARCIAL2_MAX_SIMULACROS,
      maxEvaluaciones: PARCIAL2_MAX_EVALUACIONES
    };
  }
  if (nowMs <= evalEndMs) {
    return {
      kind: 'evaluacion',
      label: override ? 'Habilitación especial activa' : 'Evaluación (18:45 - 20:00)',
      maxAttempts: PARCIAL2_MAX_TOTAL,
      simStart: simStartMs,
      evalStart: evalStartMs,
      evalEnd: evalEndMs,
      maxSimulacros: PARCIAL2_MAX_SIMULACROS,
      maxEvaluaciones: PARCIAL2_MAX_EVALUACIONES
    };
  }
  return {
    kind: 'closed',
    label: 'El Parcial 2 ha finalizado',
    maxAttempts: PARCIAL2_MAX_TOTAL,
    simStart: simStartMs,
    evalStart: evalStartMs,
    evalEnd: evalEndMs,
    maxSimulacros: PARCIAL2_MAX_SIMULACROS,
    maxEvaluaciones: PARCIAL2_MAX_EVALUACIONES
  };
}

/** Extensión del simulacro o de ambos intentos de Algoritmos P2 por correo. */
export function getAlgoP2Override(email) {
  const key = (email || '').toLowerCase();
  const override = STUDENT_OVERRIDES[key];
  if (!override) return null;
  // Ventana especial que habilita simulacro Y evaluación al mismo tiempo.
  if (override.algoP2BothOpen && override.algoP2BothClose) {
    const open = override.algoP2BothOpen.getTime();
    const close = override.algoP2BothClose.getTime();
    return {
      email: key,
      both: true,
      prepOpen: open,
      prepClose: close,
      evalStart: open,
      evalEnd: close,
      open,
      close,
      maxAttempts: override.algoP2MaxAttempts || ALGO_P2_MAX_TOTAL
    };
  }
  // Override solo de evaluación (p. ej. Andrés Ojeda para terminar el DFD).
  if (override.algoP2EvalEnd) {
    return {
      email: key,
      both: false,
      prepOpen: (override.algoP2PrepOpen || ALGO_P2_PREP_OPEN).getTime(),
      prepClose: (override.algoP2PrepClose || ALGO_P2_PREP_CLOSE).getTime(),
      evalStart: (override.algoP2EvalStart || ALGO_P2_EVAL_START).getTime(),
      evalEnd: override.algoP2EvalEnd.getTime(),
      maxAttempts: override.algoP2MaxAttempts || ALGO_P2_MAX_TOTAL
    };
  }
  if (!override.algoP2PrepOpen) return null;
  return {
    email: key,
    both: false,
    prepOpen: override.algoP2PrepOpen.getTime(),
    prepClose: (override.algoP2PrepClose || ALGO_P2_PREP_CLOSE).getTime(),
    evalStart: (override.algoP2EvalStart || ALGO_P2_EVAL_START).getTime(),
    evalEnd: (override.algoP2EvalEnd || ALGO_P2_EVAL_END).getTime()
  };
}

/** Extensión del simulacro o de ambos intentos de DW2 P2 por correo. */
export function getDW2P2Override(email) {
  const key = (email || '').toLowerCase();
  const override = STUDENT_OVERRIDES[key];
  if (!override) return null;
  if (override.dw2P2BothOpen && override.dw2P2BothClose) {
    const open = override.dw2P2BothOpen.getTime();
    const close = override.dw2P2BothClose.getTime();
    return {
      email: key,
      both: true,
      prepOpen: open,
      prepClose: close,
      evalStart: open,
      evalEnd: close,
      open,
      close,
      maxAttempts: override.dw2P2MaxAttempts || DW2P2_MAX_TOTAL
    };
  }
  if (!override.dw2P2PrepOpen) return null;
  return {
    email: key,
    both: false,
    prepOpen: override.dw2P2PrepOpen.getTime(),
    prepClose: (override.dw2P2PrepClose || DW2P2_PREP_CLOSE).getTime(),
    evalStart: (override.dw2P2EvalStart || DW2P2_EVAL_START).getTime(),
    evalEnd: (override.dw2P2EvalEnd || DW2P2_EVAL_END).getTime()
  };
}

/**
 * Ventana vigente del Parcial 2 para Algoritmos o DW2.
 * @param {'algo'|'dw2'} course
 */
export function getP2Window(course, now = nowColombia(), userEmail = '') {
  const subject = course === 'algo' ? ALGO_P2_SUBJECT : DW2P2_SUBJECT;
  const config = P2_CONFIGS[subject];
  const override = course === 'algo' ? getAlgoP2Override(userEmail) : getDW2P2Override(userEmail);
  const nowMs = now instanceof Date ? now.getTime() : now;
  const prepOpen = override ? override.prepOpen : config.prepOpen.getTime();
  const prepClose = override ? override.prepClose : config.prepClose.getTime();
  const evalStart = override ? override.evalStart : config.evalStart.getTime();
  const evalEnd = override ? override.evalEnd : config.evalEnd.getTime();
  const base = {
    prepOpen,
    prepClose,
    evalStart,
    evalEnd,
    maxSimulacros: config.maxSimulacros,
    maxEvaluaciones: config.maxEvaluaciones,
    maxAttempts: config.maxSimulacros + config.maxEvaluaciones,
    override: !!override
  };

  // Ventana especial: simulacro y evaluación disponibles a la vez.
  if (override?.both) {
    if (nowMs < override.open) {
      return { ...base, kind: 'closed', label: `El ${config.name} aún no está habilitado` };
    }
    if (nowMs <= override.close) {
      return {
        ...base,
        kind: 'habilitado',
        label: 'Simulacro y evaluación habilitados',
        maxAttempts: override.maxAttempts
      };
    }
    return { ...base, kind: 'closed', label: `El ${config.name} ha finalizado` };
  }

  if (nowMs < prepOpen) {
    return { ...base, kind: 'closed', label: `El ${config.name} aún no está habilitado` };
  }
  if (nowMs < prepClose) {
    return { ...base, kind: 'preparacion', label: override ? 'Simulacro (habilitación anticipada)' : 'Simulacro' };
  }
  if (nowMs >= evalStart && nowMs <= evalEnd) {
    return { ...base, kind: 'evaluacion', label: 'Evaluación (18:30 - 20:30)' };
  }
  return { ...base, kind: 'closed', label: `El ${config.name} ha finalizado` };
}

export function getTallerOverride(email) {
  const key = (email || '').toLowerCase();
  const override = STUDENT_OVERRIDES[key];
  if (!override || !override.tallerDeadline) return null;
  return {
    email: key,
    deadline: override.tallerDeadline.getTime(),
    maxAttempts: override.tallerMaxAttempts
  };
}

export function isSubmissionAllowed(subject, userEmail, usedAttempts, submittedAtMs, now = nowColombia()) {
  const nowMs = now.getTime();

  if (subject === TALLER_ALGO_SUBJECT) {
    const checkMs = submittedAtMs && Number.isFinite(submittedAtMs) ? submittedAtMs : nowMs;
    if (checkMs < TALLER_ALGO_OPEN.getTime() || checkMs > TALLER_ALGO_CLOSE.getTime()) {
      return { allowed: false, reason: 'El Taller 1 de Algoritmos está fuera de horario (06/10 hasta 07/10 23:59)' };
    }
    if (usedAttempts >= TALLER_ALGO_MAX_ATTEMPTS) {
      return { allowed: false, reason: 'Has alcanzado el máximo de intentos del taller' };
    }
    return { allowed: true, reason: null };
  }

  if (subject === ALGO_P1_SUBJECT) {
    const checkMs = submittedAtMs && Number.isFinite(submittedAtMs) ? submittedAtMs : nowMs;
    const override = getAlgoP1Override(userEmail);
    if (override) {
      if (checkMs < override.open || checkMs > override.close) {
        return { allowed: false, reason: 'El Parcial 1 de Algoritmos está fuera de tu horario habilitado (hasta el 22/11 23:59)' };
      }
      if (usedAttempts >= override.maxAttempts) {
        return { allowed: false, reason: 'Has alcanzado el máximo de intentos del parcial' };
      }
      return { allowed: true, reason: null };
    }
    if (checkMs < ALGO_P1_OPEN.getTime() || checkMs > ALGO_P1_CLOSE.getTime()) {
      return { allowed: false, reason: 'El Parcial 1 de Algoritmos está fuera de horario (lunes 19 al miércoles 28/10, hasta medianoche)' };
    }
    if (usedAttempts >= ALGO_P1_MAX_ATTEMPTS) {
      return { allowed: false, reason: 'Has alcanzado el máximo de intentos del parcial' };
    }
    return { allowed: true, reason: null };
  }

  if (subject === DW2P1_SUBJECT) {
    const checkMs = submittedAtMs && Number.isFinite(submittedAtMs) ? submittedAtMs : nowMs;
    const override = getDW2P1Override(userEmail);
    if (override) {
      if (checkMs < override.open || checkMs > override.close) {
        return { allowed: false, reason: 'El Parcial 1 de DW2 está fuera de tu horario habilitado' };
      }
      if (usedAttempts >= override.maxAttempts) {
        return { allowed: false, reason: 'Has alcanzado el máximo de intentos del parcial' };
      }
      return { allowed: true, reason: null };
    }
    if (isDW2P1Eval(checkMs, userEmail)) {
      if (usedAttempts >= DW2P1_MAX_ATTEMPTS) {
        return { allowed: false, reason: 'Has alcanzado el máximo de intentos del parcial' };
      }
      return { allowed: true, reason: null };
    }
    if (isDW2P1Prep(checkMs)) {
      if (usedAttempts >= DW2P1_PREP_MAX) {
        return { allowed: false, reason: 'Ya usaste tus 2 intentos de preparación; la evaluación es del 19 al 21/10 (hasta medianoche)' };
      }
      return { allowed: true, reason: null };
    }
    return { allowed: false, reason: 'El Parcial 1 de DW2: preparación hasta el 13/10 y evaluación del 19 al 21/10 (hasta medianoche)' };
  }

  if (subject === ALGO_P2_SUBJECT || subject === DW2P2_SUBJECT) {
    const checkMs = submittedAtMs && Number.isFinite(submittedAtMs) ? submittedAtMs : nowMs;
    const course = subject === ALGO_P2_SUBJECT ? 'algo' : 'dw2';
    const window = getP2Window(course, new Date(checkMs), userEmail);
    if (window.kind === 'closed') {
      return { allowed: false, reason: window.label };
    }
    const limit = window.kind === 'evaluacion' || window.kind === 'habilitado'
      ? window.maxAttempts
      : window.maxSimulacros;
    if (usedAttempts >= limit) {
      return { allowed: false, reason: 'Has alcanzado el máximo de intentos permitidos' };
    }
    return { allowed: true, reason: null };
  }

  if (subject === EXAM_SUBJECTS.PARCIAL2) {
    const checkMs = submittedAtMs && Number.isFinite(submittedAtMs) ? submittedAtMs : nowMs;
    const window = getParcial2Window(new Date(checkMs), userEmail);
    if (window.kind === 'closed') {
      return { allowed: false, reason: window.label };
    }
    if (usedAttempts >= window.maxAttempts) {
      return { allowed: false, reason: 'Has alcanzado el máximo de intentos permitidos' };
    }
    return { allowed: true, reason: null };
  }

  if (subject === EXAM_SUBJECTS.TALLER) {
    const override = getTallerOverride(userEmail);
    if (override) {
      // El guardado puede validarse contra el momento real del intento (submittedAt)
      // para no perder intentos que se hicieron dentro del plazo pero se sincronizaron después.
      const checkMs = submittedAtMs && Number.isFinite(submittedAtMs) ? submittedAtMs : nowMs;
      if (checkMs > override.deadline) {
        return { allowed: false, reason: 'El plazo del taller ha vencido' };
      }
      if (usedAttempts >= override.maxAttempts) {
        return { allowed: false, reason: 'Has alcanzado el máximo de intentos del taller' };
      }
      return { allowed: true, reason: null };
    }
    return { allowed: true, reason: null };
  }

  return { allowed: true, reason: null };
}
