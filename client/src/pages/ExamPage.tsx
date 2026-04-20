import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api';
import { WarningModal } from '../components/WarningModal';
import { useExamContext } from '../context/ExamContext';
import { useAuditMonitor } from '../hooks/useAuditMonitor';
import { useDebouncedAutosave } from '../hooks/useDebouncedAutosave';
import { useFullscreen } from '../hooks/useFullscreen';

export function ExamPage() {
  const navigate = useNavigate();
  const { sessionMeta, session, setSession, answers, setAnswer } = useExamContext();
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [warn, setWarn] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { isFullscreen } = useFullscreen();

  useEffect(() => {
    if (!sessionMeta) {
      navigate('/');
      return;
    }
    api.getSession(sessionMeta.sessionId).then((loaded) => {
      setSession(loaded);
      const fromServer = Object.fromEntries(loaded.answers.map((a) => [a.questionId, a.response]));
      Object.entries(fromServer).forEach(([q, r]) => setAnswer(Number(q), r));
      const endAt = new Date(sessionMeta.startedAtUtc).getTime() + sessionMeta.durationMinutes * 60000;
      setSecondsLeft(Math.max(0, Math.floor((endAt - Date.now()) / 1000)));
    }).catch(() => setWarn('No se pudo cargar la sesión.'));
  }, [sessionMeta, navigate, setSession, setAnswer]);

  useEffect(() => {
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => { window.removeEventListener('online', online); window.removeEventListener('offline', offline); };
  }, []);

  const payloadAnswers = useMemo(() => Object.entries(answers).map(([questionId, response]) => ({ questionId: Number(questionId), response })), [answers]);

  const reportAudit = useCallback(async (eventType: string, details?: string, countsAsInfraction = true) => {
    if (!sessionMeta) return;
    try {
      const result = await api.auditEvent(sessionMeta.sessionId, { eventType, details, timestampUtc: new Date().toISOString(), countsAsInfraction });
      setWarn(`Evento detectado: ${eventType}. Infracciones: ${result.infractionCount}`);
      if (result.status === 'Invalidated') {
        navigate('/finished?status=invalidated');
      }
      if (session) {
        setSession({ ...session, infractionCount: result.infractionCount, status: result.status as any });
      }
    } catch {
      setWarn('No se pudo reportar auditoría al backend.');
    }
  }, [sessionMeta, navigate, session, setSession]);

  useAuditMonitor({ enabled: Boolean(sessionMeta && session?.status === 'InProgress'), allowCopyPaste: sessionMeta?.allowCopyPaste ?? false, report: reportAudit });

  useDebouncedAutosave(() => {
    if (!sessionMeta || !payloadAnswers.length) return;
    api.autosave(sessionMeta.sessionId, { answers: payloadAnswers }).catch(() => undefined);
  }, (sessionMeta?.autoSaveIntervalSeconds ?? 15) * 1000, [payloadAnswers, sessionMeta?.sessionId]);

  useEffect(() => {
    if (secondsLeft === 0 && sessionMeta && session?.status === 'InProgress') {
      api.finish(sessionMeta.sessionId, { answers: payloadAnswers }).finally(() => navigate('/finished?status=finished'));
    }
  }, [secondsLeft, sessionMeta, session, payloadAnswers, navigate]);

  if (!session || !sessionMeta) return <div className="container"><div className="card">Cargando...</div></div>;
  if (session.status !== 'InProgress') {
    navigate(`/finished?status=${session.status.toLowerCase()}`);
    return null;
  }

  const question = session.questions[index];
  const onFinish = async () => {
    await api.finish(sessionMeta.sessionId, { answers: payloadAnswers });
    navigate('/finished?status=finished');
  };

  return (
    <div className="container">
      <div className="card">
        <div className="row">
          <div className="col"><strong>Alumno:</strong> {session.fullName} ({session.identifier})</div>
          <div className="col"><span className="timer">Tiempo restante: {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</span></div>
          <div className="col">Pantalla completa: <span className="badge">{isFullscreen ? 'Activa' : 'No activa'}</span></div>
          <div className="col">Infracciones: <span className="warning">{session.infractionCount}/{session.maxInfractions}</span></div>
          <div className="col">Conexión: <span className={isOnline ? 'status-online' : 'status-offline'}>{isOnline ? 'Online' : 'Offline'}</span></div>
        </div>
      </div>
      <div className="card">
        <div className="question-nav">
          {session.questions.map((q, idx) => <button key={q.id} className="secondary" onClick={() => setIndex(idx)}>{idx + 1}</button>)}
        </div>
        <h3>Pregunta {index + 1}</h3>
        <p>{question.prompt}</p>
        {question.type === 'ShortAnswer' && (
          <textarea rows={4} value={answers[question.id] ?? ''} onChange={(e) => setAnswer(question.id, e.target.value)} />
        )}
        {(question.type === 'MultipleChoice' || question.type === 'TrueFalse') && question.options.map((opt) => (
          <label key={opt}>
            <input type="radio" checked={answers[question.id] === opt} onChange={() => setAnswer(question.id, opt)} /> {opt}
          </label>
        ))}
        <div className="row">
          <button className="secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))}>Anterior</button>
          <button className="secondary" onClick={() => setIndex((i) => Math.min(session.questions.length - 1, i + 1))}>Siguiente</button>
          <button className="danger" onClick={onFinish}>Finalizar examen</button>
        </div>
      </div>
      <WarningModal open={Boolean(warn)} title="Advertencia de auditoría" message={warn} onClose={() => setWarn('')} />
    </div>
  );
}
