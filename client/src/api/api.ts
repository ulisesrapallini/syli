import type { SessionDto, StartExamResponse } from '../types/exam';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  startExam: (payload: { fullName: string; identifier: string; examToken: string }) =>
    request<StartExamResponse>('/exam/start', { method: 'POST', body: JSON.stringify(payload) }),
  getSession: (sessionId: string) => request<SessionDto>(`/exam/${sessionId}`),
  saveAnswer: (sessionId: string, payload: { questionId: number; response: string }) =>
    request<void>(`/exam/${sessionId}/answer`, { method: 'POST', body: JSON.stringify(payload) }),
  autosave: (sessionId: string, payload: { answers: { questionId: number; response: string }[] }) =>
    request<void>(`/exam/${sessionId}/autosave`, { method: 'POST', body: JSON.stringify(payload) }),
  auditEvent: (sessionId: string, payload: { eventType: string; details?: string; timestampUtc: string; countsAsInfraction?: boolean }) =>
    request<{ status: string; infractionCount: number; finalNote?: string }>(`/exam/${sessionId}/audit-event`, { method: 'POST', body: JSON.stringify(payload) }),
  finish: (sessionId: string, payload: { answers: { questionId: number; response: string }[] }) =>
    request<void>(`/exam/${sessionId}/finish`, { method: 'POST', body: JSON.stringify(payload) }),
  invalidate: (sessionId: string, payload: { reason: string }) =>
    request<void>(`/exam/${sessionId}/invalidate`, { method: 'POST', body: JSON.stringify(payload) }),
  adminSessions: () => request<any[]>('/admin/sessions'),
  adminSessionDetail: (sessionId: string) => request<any>(`/admin/sessions/${sessionId}`)
};
