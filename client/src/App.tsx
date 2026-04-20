import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { LoginExamPage } from './pages/LoginExamPage';
import { ExamInstructionsPage } from './pages/ExamInstructionsPage';
import { ExamPage } from './pages/ExamPage';
import { ExamFinishedPage } from './pages/ExamFinishedPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <>
      <nav className="container" style={{ paddingBottom: 0 }}>
        <div className="card" style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/">Examen</Link>
          <Link to="/admin">Administración</Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<LoginExamPage />} />
        <Route path="/instructions" element={<ExamInstructionsPage />} />
        <Route path="/exam" element={<ExamPage />} />
        <Route path="/finished" element={<ExamFinishedPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
