import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api';
import { useExamContext } from '../context/ExamContext';

export function LoginExamPage() {
  const navigate = useNavigate();
  const { setSessionMeta, reset } = useExamContext();
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [examToken, setExamToken] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !identifier.trim() || !examToken.trim()) {
      setError('Complete todos los campos.');
      return;
    }
    try {
      reset();
      const session = await api.startExam({ fullName, identifier, examToken });
      setSessionMeta(session);
      navigate('/instructions');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Ingreso al examen</h1>
        <form onSubmit={onSubmit}>
          <label>Nombre y apellido</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <label>DNI / Identificador</label>
          <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
          <label>Código/token de examen</label>
          <input value={examToken} onChange={(e) => setExamToken(e.target.value)} />
          {error && <p className="error">{error}</p>}
          <button type="submit">Iniciar</button>
        </form>
      </div>
    </div>
  );
}
