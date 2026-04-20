import { useEffect, useState } from 'react';
import { api } from '../api/api';

export function AdminPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>();

  useEffect(() => { api.adminSessions().then(setSessions).catch(() => undefined); }, []);

  const loadDetail = async (sessionId: string) => {
    const d = await api.adminSessionDetail(sessionId);
    setDetail(d);
  };

  const exportAuditJson = () => {
    if (!detail) return;
    const blob = new Blob([JSON.stringify(detail.auditEvents, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-${detail.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Panel administrativo</h1>
        <table className="table">
          <thead><tr><th>Alumno</th><th>ID</th><th>Estado</th><th>Infracciones</th><th>Inicio</th><th></th></tr></thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.sessionId}>
                <td>{s.fullName}</td><td>{s.identifier}</td><td>{s.status}</td><td>{s.infractionCount}</td><td>{new Date(s.startedAtUtc).toLocaleString()}</td>
                <td><button className="secondary" onClick={() => loadDetail(s.sessionId)}>Ver</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {detail && (
        <div className="card">
          <h2>Detalle de sesión</h2>
          <p><strong>{detail.fullName}</strong> — {detail.status} — Infracciones: {detail.infractionCount}</p>
          <button onClick={exportAuditJson}>Exportar auditoría JSON</button>
          <h3>Respuestas</h3>
          <ul>{detail.answers.map((a: any) => <li key={a.questionId}><strong>Q{a.questionId}:</strong> {a.response}</li>)}</ul>
          <h3>Eventos de auditoría</h3>
          <ul>{detail.auditEvents.map((a: any, i: number) => <li key={i}>{new Date(a.timestampUtc).toLocaleString()} - {a.eventType} - {a.details}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
