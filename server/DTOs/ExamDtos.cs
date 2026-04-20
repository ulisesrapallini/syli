using Server.Models;

namespace Server.DTOs;

public record StartExamRequest(string FullName, string Identifier, string ExamToken);

public record StartExamResponse(Guid SessionId, DateTime StartedAtUtc, int DurationMinutes, int MaxInfractions, bool AllowCopyPaste, int AutoSaveIntervalSeconds);

public record QuestionDto(int Id, string Prompt, QuestionType Type, string[] Options);

public record SessionDto(
    Guid SessionId,
    string FullName,
    string Identifier,
    SessionStatus Status,
    DateTime StartedAtUtc,
    DateTime? FinishedAtUtc,
    int InfractionCount,
    int DurationMinutes,
    int MaxInfractions,
    List<QuestionDto> Questions,
    List<AnswerDto> Answers,
    List<AuditEventDto> AuditEvents);

public record AnswerRequest(int QuestionId, string Response);
public record AutosaveRequest(List<AnswerRequest> Answers);
public record FinishRequest(List<AnswerRequest> Answers);
public record InvalidateRequest(string Reason);
public record AuditEventRequest(string EventType, string? Details, DateTime TimestampUtc, bool CountsAsInfraction = true);

public record AnswerDto(int QuestionId, string Response, DateTime UpdatedAtUtc);
public record AuditEventDto(string EventType, string? Details, DateTime TimestampUtc, bool CountsAsInfraction);

public record AdminSessionSummaryDto(Guid SessionId, string FullName, string Identifier, SessionStatus Status, int InfractionCount, DateTime StartedAtUtc, DateTime? FinishedAtUtc);
