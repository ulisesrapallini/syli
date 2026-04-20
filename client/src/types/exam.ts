export type SessionStatus = 'InProgress' | 'Finished' | 'Invalidated';
export type QuestionType = 'MultipleChoice' | 'TrueFalse' | 'ShortAnswer';

export interface QuestionDto {
  id: number;
  prompt: string;
  type: QuestionType;
  options: string[];
}

export interface AnswerDto {
  questionId: number;
  response: string;
  updatedAtUtc: string;
}

export interface AuditEventDto {
  eventType: string;
  details?: string;
  timestampUtc: string;
  countsAsInfraction: boolean;
}

export interface SessionDto {
  sessionId: string;
  fullName: string;
  identifier: string;
  status: SessionStatus;
  startedAtUtc: string;
  finishedAtUtc?: string;
  infractionCount: number;
  durationMinutes: number;
  maxInfractions: number;
  questions: QuestionDto[];
  answers: AnswerDto[];
  auditEvents: AuditEventDto[];
}

export interface StartExamResponse {
  sessionId: string;
  startedAtUtc: string;
  durationMinutes: number;
  maxInfractions: number;
  allowCopyPaste: boolean;
  autoSaveIntervalSeconds: number;
}
