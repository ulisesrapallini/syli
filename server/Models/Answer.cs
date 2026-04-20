namespace Server.Models;

public class Answer
{
    public int Id { get; set; }
    public Guid SessionId { get; set; }
    public int QuestionId { get; set; }
    public string Response { get; set; } = string.Empty;
    public DateTime UpdatedAtUtc { get; set; }

    public StudentExamSession? Session { get; set; }
    public Question? Question { get; set; }
}
