import { useNavigate } from 'react-router-dom';
import { useExamContext } from '../context/ExamContext';
import { useFullscreen } from '../hooks/useFullscreen';

export function ExamInstructionsPage() {
  const navigate = useNavigate();
  const { sessionMeta } = useExamContext();
  const { requestFullscreen } = useFullscreen();

  if (!sessionMeta) {
    navigate('/');
    return null;
  }

  const start = async () => {
    try {
      await requestFullscreen();
    } catch {
      // ignore failure; still allow start and monitor
    }
    navigate('/exam');
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Instrucciones previas</h1>
        <ul>
          <li>Este examen debe rendirse en pantalla completa.</li>
          <li>Cada pérdida de foco o cambio de pestaña se registra como infracción.</li>
          <li>Al superar el límite permitido, el examen se invalida automáticamente.</li>
        </ul>
        <button onClick={start}>Comenzar examen</button>
      </div>
    </div>
  );
}
