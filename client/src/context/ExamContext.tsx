import { createContext, useContext, useMemo, useState } from 'react';
import type { SessionDto, StartExamResponse } from '../types/exam';

interface ExamState {
  sessionMeta?: StartExamResponse;
  session?: SessionDto;
  answers: Record<number, string>;
  setAnswer: (questionId: number, response: string) => void;
  setSessionMeta: (meta?: StartExamResponse) => void;
  setSession: (session?: SessionDto) => void;
  reset: () => void;
}

const ExamContext = createContext<ExamState | undefined>(undefined);

export function ExamProvider({ children }: { children: React.ReactNode }) {
  const [sessionMeta, setSessionMeta] = useState<StartExamResponse>();
  const [session, setSession] = useState<SessionDto>();
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const value = useMemo(
    () => ({
      sessionMeta,
      session,
      answers,
      setAnswer: (questionId: number, response: string) => setAnswers((prev) => ({ ...prev, [questionId]: response })),
      setSessionMeta,
      setSession,
      reset: () => {
        setSessionMeta(undefined);
        setSession(undefined);
        setAnswers({});
      }
    }),
    [sessionMeta, session, answers]
  );

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
}

export function useExamContext() {
  const ctx = useContext(ExamContext);
  if (!ctx) throw new Error('useExamContext must be used inside ExamProvider');
  return ctx;
}
