// Tests unitarios de las ventanas e intentos de los parciales (node --test, sin base de datos).
// Cubren el candado que decide si el envío de un estudiante se acepta o se rechaza (403).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TALLER_ALGO_SUBJECT,
  TALLER_ALGO_MAX_ATTEMPTS,
  ALGO_P1_SUBJECT,
  ALGO_P1_OPEN,
  ALGO_P1_CLOSE,
  ALGO_P1_MAX_ATTEMPTS,
  DW2P1_SUBJECT,
  DW2P1_PREP_OPEN,
  DW2P1_PREP_CLOSE,
  DW2P1_OPEN,
  DW2P1_CLOSE,
  DW2P1_PREP_MAX,
  DW2P1_MAX_ATTEMPTS,
  isTallerAlgoOpen,
  isAlgoP1Open,
  isDW2P1Open,
  isSubmissionAllowed,
  ALGO_P2_SUBJECT,
  ALGO_P2_PREP_OPEN,
  ALGO_P2_EVAL_END,
  DW2P2_SUBJECT,
  DW2P2_PREP_OPEN,
  DW2P2_EVAL_END,
  getP2Window
} from './schedule.js';

// Fechas absolutas en hora Colombia (UTC-5): deterministas en cualquier máquina.
const bogota = (iso) => new Date(`${iso}-05:00`);
const ms = (iso) => bogota(iso).getTime();

// Correo genérico sin overrides: representa a un estudiante con la ventana general.
const ALUMNO = 'alumno@cinar.edu.co';

describe('Parcial 1 de Algoritmos — ventana lunes 19 al miércoles 28/10 (hasta medianoche)', () => {
  it('constantes exactas: 19/10 00:00 → 28/10 23:59:59 y 2 intentos', () => {
    assert.equal(ALGO_P1_OPEN.toISOString(), '2026-10-19T05:00:00.000Z');
    assert.equal(ALGO_P1_CLOSE.toISOString(), '2026-10-29T04:59:59.000Z');
    assert.equal(ALGO_P1_MAX_ATTEMPTS, 2);
    assert.equal(ALGO_P1_SUBJECT, 'Algoritmos - Parcial 1');
  });

  it('isAlgoP1Open: bordes domingo → lunes → miércoles 28 → jueves 29', () => {
    assert.equal(isAlgoP1Open(bogota('2026-10-18T23:59:59')), false);
    assert.equal(isAlgoP1Open(bogota('2026-10-19T00:00:00')), true);
    assert.equal(isAlgoP1Open(bogota('2026-10-19T12:00:00')), true);
    assert.equal(isAlgoP1Open(bogota('2026-10-28T23:59:59')), true);
    assert.equal(isAlgoP1Open(bogota('2026-10-29T00:00:00')), false);
  });

  it('isAlgoP1Open acepta ms numéricos (submittedAt del intento)', () => {
    assert.equal(isAlgoP1Open(ms('2026-10-19T10:00:00')), true);
    assert.equal(isAlgoP1Open(ms('2026-10-21T10:00:00')), true);
    assert.equal(isAlgoP1Open(ms('2026-10-29T10:00:00')), false);
  });

  it('isSubmissionAllowed: 0 y 1 intento dentro de ventana → permitido', () => {
    const now = bogota('2026-10-19T10:00:00');
    assert.deepEqual(isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 0, null, now), { allowed: true, reason: null });
    assert.deepEqual(isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 1, null, now), { allowed: true, reason: null });
  });

  it('isSubmissionAllowed: con 2 intentos → rechaza con mensaje de máximo', () => {
    const res = isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 2, null, bogota('2026-10-20T18:00:00'));
    assert.equal(res.allowed, false);
    assert.equal(res.reason, 'Has alcanzado el máximo de intentos del parcial');
  });

  it('isSubmissionAllowed: fuera de ventana → rechaza con mensaje de horario', () => {
    const fuera = isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 0, null, bogota('2026-10-18T22:00:00'));
    assert.equal(fuera.allowed, false);
    assert.equal(fuera.reason, 'El Parcial 1 de Algoritmos está fuera de horario (lunes 19 al miércoles 28/10, hasta medianoche)');

    const tarde = isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 0, null, bogota('2026-10-29T00:00:01'));
    assert.equal(tarde.allowed, false);
    assert.equal(tarde.reason, 'El Parcial 1 de Algoritmos está fuera de horario (lunes 19 al miércoles 28/10, hasta medianoche)');
  });

  it('isSubmissionAllowed: intento hecho en ventana se acepta al sincronizar tarde (submittedAt manda)', () => {
    const res = isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 0, ms('2026-10-20T23:50:00'), bogota('2026-10-28T09:00:00'));
    assert.deepEqual(res, { allowed: true, reason: null });
  });

  it('isSubmissionAllowed: bordes del 28/10 23:59:59 dentro y 29/10 00:00 fuera', () => {
    assert.equal(isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 1, ms('2026-10-28T23:59:59'), bogota('2026-10-28T23:59:59')).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P1_SUBJECT, ALUMNO, 1, ms('2026-10-29T00:00:00'), bogota('2026-10-29T00:00:00')).allowed, false);
  });
});

describe('Parcial 1 de DW2 — preparación 8–13/10 y evaluación del 19 al 21/10 (hasta medianoche)', () => {
  it('constantes exactas: prep 8–13/10, evaluación 19–21/10 y esquema 2+2', () => {
    assert.equal(DW2P1_PREP_OPEN.toISOString(), '2026-10-08T05:00:00.000Z');
    assert.equal(DW2P1_PREP_CLOSE.toISOString(), '2026-10-14T04:59:59.000Z');
    assert.equal(DW2P1_OPEN.toISOString(), '2026-10-19T05:00:00.000Z');
    assert.equal(DW2P1_CLOSE.toISOString(), '2026-10-22T04:59:59.000Z');
    assert.equal(DW2P1_PREP_MAX, 2);
    assert.equal(DW2P1_MAX_ATTEMPTS, 4);
  });

  it('isDW2P1Open: cubre prep + evaluación (el hueco 14–18/10 lo bloquea el gate, no el candado)', () => {
    assert.equal(isDW2P1Open(bogota('2026-10-07T23:59:59')), false);
    assert.equal(isDW2P1Open(bogota('2026-10-08T00:00:00')), true);
    assert.equal(isDW2P1Open(bogota('2026-10-13T23:59:59')), true);
    assert.equal(isDW2P1Open(bogota('2026-10-16T12:00:00')), true);
    assert.equal(isDW2P1Open(bogota('2026-10-18T23:59:59')), true);
    assert.equal(isDW2P1Open(bogota('2026-10-19T00:00:00')), true);
    assert.equal(isDW2P1Open(bogota('2026-10-21T00:00:00')), true);
    assert.equal(isDW2P1Open(bogota('2026-10-21T23:59:59')), true);
    assert.equal(isDW2P1Open(bogota('2026-10-22T00:00:00')), false);
  });

  it('preparación: 0 y 1 intento permitido; el 2.º ya bloquea con aviso de evaluación', () => {
    const now = bogota('2026-10-10T20:00:00');
    assert.equal(isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 0, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 1, null, now).allowed, true);
    const res = isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 2, null, now);
    assert.equal(res.allowed, false);
    assert.equal(res.reason, 'Ya usaste tus 2 intentos de preparación; la evaluación es del 19 al 21/10 (hasta medianoche)');
  });

  it('hueco 14–18/10: rechaza con el mensaje de la evaluación 19–21/10', () => {
    const res = isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 2, null, bogota('2026-10-16T12:00:00'));
    assert.equal(res.allowed, false);
    assert.equal(res.reason, 'El Parcial 1 de DW2: preparación hasta el 13/10 y evaluación del 19 al 21/10 (hasta medianoche)');
  });

  it('evaluación 19–21/10: intentos 3 y 4 permitidos; el 5.º bloqueado por máximo', () => {
    const now = bogota('2026-10-19T15:00:00');
    assert.equal(isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 2, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 3, null, now).allowed, true);
    const res = isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 4, null, now);
    assert.equal(res.allowed, false);
    assert.equal(res.reason, 'Has alcanzado el máximo de intentos del parcial');
  });

  it('bordes: 18/10 23:59:59 rechazado (hueco) y 19/10 00:00 aceptado (evaluación)', () => {
    const g = isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 2, ms('2026-10-18T23:59:59'), bogota('2026-10-25T09:00:00'));
    assert.equal(g.allowed, false);
    const e = isSubmissionAllowed(DW2P1_SUBJECT, 'd.algo@cinar.edu.co', 2, ms('2026-10-19T00:00:00'), bogota('2026-10-25T09:00:00'));
    assert.equal(e.allowed, true);
  });
});

describe('Taller 1 de Algoritmos — ventana 06/10 14:00 a 07/10 23:59', () => {
  it('isTallerAlgoOpen: bordes de apertura y cierre', () => {
    assert.equal(isTallerAlgoOpen(bogota('2026-10-06T13:59:59')), false);
    assert.equal(isTallerAlgoOpen(bogota('2026-10-06T14:00:00')), true);
    assert.equal(isTallerAlgoOpen(bogota('2026-10-07T23:59:59')), true);
    assert.equal(isTallerAlgoOpen(bogota('2026-10-08T00:00:00')), false);
  });

  it('gate de intentos: 0 y 1 permitido; el 2.º bloqueado', () => {
    assert.equal(isSubmissionAllowed(TALLER_ALGO_SUBJECT, ALUMNO, 0, null, bogota('2026-10-06T15:00:00')).allowed, true);
    assert.equal(isSubmissionAllowed(TALLER_ALGO_SUBJECT, ALUMNO, 1, null, bogota('2026-10-07T10:00:00')).allowed, true);
    const res = isSubmissionAllowed(TALLER_ALGO_SUBJECT, ALUMNO, TALLER_ALGO_MAX_ATTEMPTS, null, bogota('2026-10-07T10:00:00'));
    assert.equal(res.allowed, false);
    assert.equal(res.reason, 'Has alcanzado el máximo de intentos del taller');
  });

  it('fuera de ventana rechaza con el mensaje del taller', () => {
    const res = isSubmissionAllowed(TALLER_ALGO_SUBJECT, ALUMNO, 0, null, bogota('2026-10-08T10:00:00'));
    assert.equal(res.allowed, false);
    assert.equal(res.reason, 'El Taller 1 de Algoritmos está fuera de horario (06/10 hasta 07/10 23:59)');
  });
});

describe('Asuntos que no son evaluación de estos parciales', () => {
  it('otras materias no se bloquean por estas ventanas', () => {
    assert.deepEqual(
      isSubmissionAllowed('Matemáticas - Quiz', ALUMNO, 5, null, bogota('2026-10-19T10:00:00')),
      { allowed: true, reason: null }
    );
  });
});

describe('Habilitación especial Andrés Ojeda (Algoritmos P1) y Harold Quiroz (DW2 P1) — 14/11 al 22/11 23:59', () => {
  const ANDRES = 'g.ojeda@cinar.edu.co';
  const HAROLD = 'h.quiroz@cinar.edu.co';

  it('Andrés Ojeda: ventana habilitada del 14/11 al 22/11 23:59:59', () => {
    assert.equal(isAlgoP1Open(bogota('2026-11-13T23:59:59'), ANDRES), false);
    assert.equal(isAlgoP1Open(bogota('2026-11-14T00:00:00'), ANDRES), true);
    assert.equal(isAlgoP1Open(bogota('2026-11-18T12:00:00'), ANDRES), true);
    assert.equal(isAlgoP1Open(bogota('2026-11-22T23:59:59'), ANDRES), true);
    assert.equal(isAlgoP1Open(bogota('2026-11-23T00:00:00'), ANDRES), false);
  });

  it('Andrés Ojeda: envíos permitidos en su ventana y rechazo por máximo', () => {
    const now = bogota('2026-11-15T10:00:00');
    assert.equal(isSubmissionAllowed(ALGO_P1_SUBJECT, ANDRES, 0, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P1_SUBJECT, ANDRES, 1, null, now).allowed, true);
    const maxRes = isSubmissionAllowed(ALGO_P1_SUBJECT, ANDRES, 2, null, now);
    assert.equal(maxRes.allowed, false);
    assert.equal(maxRes.reason, 'Has alcanzado el máximo de intentos del parcial');

    const outRes = isSubmissionAllowed(ALGO_P1_SUBJECT, ANDRES, 0, null, bogota('2026-11-23T00:00:01'));
    assert.equal(outRes.allowed, false);
    assert.equal(outRes.reason, 'El Parcial 1 de Algoritmos está fuera de tu horario habilitado (hasta el 22/11 23:59)');
  });

  it('Harold Quiroz: ventana habilitada de DW2 P1 del 03/12 al 04/12 23:59:59', () => {
    assert.equal(isDW2P1Open(bogota('2026-12-02T23:59:59'), HAROLD), false);
    assert.equal(isDW2P1Open(bogota('2026-12-03T00:00:00'), HAROLD), true);
    assert.equal(isDW2P1Open(bogota('2026-12-04T12:00:00'), HAROLD), true);
    assert.equal(isDW2P1Open(bogota('2026-12-04T23:59:59'), HAROLD), true);
    assert.equal(isDW2P1Open(bogota('2026-12-05T00:00:00'), HAROLD), false);
  });

  it('Harold Quiroz: un intento adicional de DW2 P1 (máx. 1) y rechazo por máximo', () => {
    const now = bogota('2026-12-03T10:00:00');
    assert.equal(isSubmissionAllowed(DW2P1_SUBJECT, HAROLD, 0, null, now).allowed, true);
    const maxRes = isSubmissionAllowed(DW2P1_SUBJECT, HAROLD, 1, null, now);
    assert.equal(maxRes.allowed, false);
    assert.equal(maxRes.reason, 'Has alcanzado el máximo de intentos del parcial');

    const outRes = isSubmissionAllowed(DW2P1_SUBJECT, HAROLD, 0, null, bogota('2026-12-05T00:00:01'));
    assert.equal(outRes.allowed, false);
    assert.equal(outRes.reason, 'El Parcial 1 de DW2 está fuera de tu horario habilitado');
  });
});

describe('Parcial 2 — Algoritmos y DW2 (diciembre 2026)', () => {
  it('Algoritmos: constantes exactas y dos fases', () => {
    assert.equal(ALGO_P2_SUBJECT, 'Algoritmos - Parcial 2');
    assert.equal(ALGO_P2_PREP_OPEN.toISOString(), '2026-11-30T13:00:00.000Z');
    assert.equal(ALGO_P2_EVAL_END.toISOString(), '2026-12-02T04:59:59.000Z');
    assert.equal(getP2Window('algo', bogota('2026-11-30T07:59:59'), ALUMNO).kind, 'closed');
    assert.equal(getP2Window('algo', bogota('2026-11-30T08:00:00'), ALUMNO).kind, 'preparacion');
    assert.equal(getP2Window('algo', bogota('2026-12-01T18:29:59'), ALUMNO).kind, 'preparacion');
    assert.equal(getP2Window('algo', bogota('2026-12-01T18:30:00'), ALUMNO).kind, 'evaluacion');
    assert.equal(getP2Window('algo', bogota('2026-12-01T20:30:00'), ALUMNO).kind, 'evaluacion');
    assert.equal(getP2Window('algo', bogota('2026-12-01T23:59:59'), ALUMNO).kind, 'evaluacion');
    assert.equal(getP2Window('algo', bogota('2026-12-02T00:00:01'), ALUMNO).kind, 'closed');
  });

  it('DW2: simulacro 01/12 08:00-18:30 y evaluación 02/12 18:30-20:30', () => {
    assert.equal(DW2P2_SUBJECT, 'Desarrollo Web 2 - Parcial 2');
    assert.equal(DW2P2_PREP_OPEN.toISOString(), '2026-12-01T13:00:00.000Z');
    assert.equal(DW2P2_EVAL_END.toISOString(), '2026-12-03T01:30:00.000Z');
    assert.equal(getP2Window('dw2', bogota('2026-11-30T23:59:59'), ALUMNO).kind, 'closed');
    assert.equal(getP2Window('dw2', bogota('2026-12-01T08:00:00'), ALUMNO).kind, 'preparacion');
    assert.equal(getP2Window('dw2', bogota('2026-12-02T18:29:59'), ALUMNO).kind, 'preparacion');
    assert.equal(getP2Window('dw2', bogota('2026-12-02T18:30:00'), ALUMNO).kind, 'evaluacion');
    assert.equal(getP2Window('dw2', bogota('2026-12-02T20:30:01'), ALUMNO).kind, 'closed');
  });

  it('Jairo y David tienen simulacro anticipado desde el 29/11; otros alumnos no', () => {
    for (const email of ['algo5@cinar.edu.co', 'algo10@cinar.edu.co']) {
      assert.equal(getP2Window('algo', bogota('2026-11-29T12:00:00'), email).kind, 'preparacion');
      assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, email, 0, ms('2026-11-29T12:00:00'), bogota('2026-11-29T12:00:00')).allowed, true);
      assert.equal(getP2Window('algo', bogota('2026-11-29T12:00:00'), ALUMNO).kind, 'closed');
    }
  });

  it('David Santiago Erazo: simulacro y evaluación habilitados hasta el 01/12 a medianoche', () => {
    const david = 'algo11@cinar.edu.co';
    assert.equal(getP2Window('algo', bogota('2026-11-30T08:00:00'), david).kind, 'habilitado');
    assert.equal(getP2Window('algo', bogota('2026-12-01T23:59:59'), david).kind, 'habilitado');
    assert.equal(getP2Window('algo', bogota('2026-12-02T00:00:01'), david).kind, 'closed');
    const now = bogota('2026-12-01T10:00:00');
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, david, 0, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, david, 1, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, david, 2, null, now).allowed, false);
  });

  it('Andrés Ojeda: evaluación P2 extendida hasta el 02/12 a medianoche', () => {
    const andres = 'g.ojeda@cinar.edu.co';
    assert.equal(getP2Window('algo', bogota('2026-12-01T19:00:00'), andres).kind, 'evaluacion');
    assert.equal(getP2Window('algo', bogota('2026-12-02T23:00:00'), andres).kind, 'evaluacion');
    assert.equal(getP2Window('algo', bogota('2026-12-03T00:00:01'), andres).kind, 'closed');
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, andres, 1, null, bogota('2026-12-02T22:00:00')).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, andres, 2, null, bogota('2026-12-02T22:00:00')).allowed, false);
  });

  it('Verónica, Iván y Julián: Algoritmos P2 hasta el 06/12 a medianoche', () => {
    const ivan = 'algo3@cinar.edu.co';
    const veronica = 'algo1@cinar.edu.co';
    const julian = 'jd.reina@cinar.edu.co';
    assert.equal(getP2Window('algo', bogota('2026-12-02T23:59:59'), ivan).kind, 'closed');
    assert.equal(getP2Window('algo', bogota('2026-12-03T00:00:00'), ivan).kind, 'habilitado');
    assert.equal(getP2Window('algo', bogota('2026-12-06T23:59:59'), veronica).kind, 'habilitado');
    assert.equal(getP2Window('algo', bogota('2026-12-06T23:59:59'), julian).kind, 'habilitado');
    assert.equal(getP2Window('algo', bogota('2026-12-07T00:00:01'), veronica).kind, 'closed');
    assert.equal(getP2Window('algo', bogota('2026-12-07T00:00:01'), julian).kind, 'closed');

    const now = bogota('2026-12-06T10:00:00');
    // Iván ya tiene 2 intentos anulados: se le permite el 3.º.
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, ivan, 2, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, ivan, 3, null, now).allowed, false);
    // Verónica no registra intentos: se le permite 1.
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, veronica, 0, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, veronica, 1, null, now).allowed, false);
    // Julián ya tiene 2 intentos: se le permite el 3.º.
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, julian, 2, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, julian, 3, null, now).allowed, false);
  });

  it('Diego Azain y Harold Quiroz: DW2 P2 con dos intentos hasta el 03/12 a medianoche', () => {
    for (const email of ['d.azain@cinar.edu.co', 'h.quiroz@cinar.edu.co']) {
      assert.equal(getP2Window('dw2', bogota('2026-12-02T21:00:00'), email).kind, 'habilitado');
      assert.equal(getP2Window('dw2', bogota('2026-12-03T23:59:59'), email).kind, 'habilitado');
      assert.equal(getP2Window('dw2', bogota('2026-12-04T00:00:01'), email).kind, 'closed');
      const now = bogota('2026-12-03T10:00:00');
      assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, email, 0, null, now).allowed, true);
      assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, email, 1, null, now).allowed, true);
      assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, email, 2, null, now).allowed, false);
    }
  });

  it('DEMO 2: simulacro y evaluación de DW2 habilitados hasta el 01/12 a medianoche', () => {
    const demo2 = 'demo2@cinar.edu.co';
    assert.equal(getP2Window('dw2', bogota('2026-11-30T08:00:00'), demo2).kind, 'habilitado');
    assert.equal(getP2Window('dw2', bogota('2026-12-01T23:59:59'), demo2).kind, 'habilitado');
    assert.equal(getP2Window('dw2', bogota('2026-12-02T00:00:01'), demo2).kind, 'closed');
    const now = bogota('2026-12-01T10:00:00');
    assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, demo2, 0, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, demo2, 1, null, now).allowed, true);
    assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, demo2, 2, null, now).allowed, false);
  });

  it('gate de intentos: 1 simulacro + 1 evaluación por curso', () => {
    const simAlgo = bogota('2026-12-01T10:00:00');
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, ALUMNO, 0, null, simAlgo).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, ALUMNO, 1, null, simAlgo).allowed, false);

    const evalAlgo = bogota('2026-12-01T19:00:00');
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, ALUMNO, 1, null, evalAlgo).allowed, true);
    assert.equal(isSubmissionAllowed(ALGO_P2_SUBJECT, ALUMNO, 2, null, evalAlgo).allowed, false);

    const evalDw2 = bogota('2026-12-02T19:00:00');
    assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, ALUMNO, 1, null, evalDw2).allowed, true);
    assert.equal(isSubmissionAllowed(DW2P2_SUBJECT, ALUMNO, 2, null, evalDw2).allowed, false);
  });
});
