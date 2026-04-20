import { Link, useSearchParams } from 'react-router-dom';

export function ExamFinishedPage() {
  const [params] = useSearchParams();
  const status = params.get('status') ?? 'finished';
  const invalidated = status === 'invalidated';

  return (
    <div className="container">
      <div className="card">
        <h1>{invalidated ? 'Examen invalidado' : 'Examen finalizado'}</h1>
        <p>
          {invalidated
            ? 'La sesión fue bloqueada automáticamente por reglas de auditoría. No es posible continuar editando respuestas.'
            : 'Las respuestas fueron enviadas correctamente. Gracias por completar el examen.'}
        </p>
        <Link to="/">Volver al ingreso</Link>
      </div>
    </div>
  );
}
