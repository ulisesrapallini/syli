namespace Server.Models;

public class StudentExamSession
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Identifier { get; set; } = string.Empty;
    public string ExamToken { get; set; } = string.Empty;
    public DateTime StartedAtUtc { get; set; }
    public DateTime? FinishedAtUtc { get; set; }
    public SessionStatus Status { get; set; } = SessionStatus.InProgress;
    public int InfractionCount { get; set; }
    public string? FinalNote { get; set; }

    public List<Answer> Answers { get; set; } = [];
    public List<AuditEvent> AuditEvents { get; set; } = [];
}
