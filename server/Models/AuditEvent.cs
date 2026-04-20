namespace Server.Models;

public class AuditEvent
{
    public int Id { get; set; }
    public Guid SessionId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string? Details { get; set; }
    public DateTime TimestampUtc { get; set; }
    public bool CountsAsInfraction { get; set; }

    public StudentExamSession? Session { get; set; }
}
