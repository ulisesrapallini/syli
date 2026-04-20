namespace Server.Models;

public class Question
{
    public int Id { get; set; }
    public string Prompt { get; set; } = string.Empty;
    public QuestionType Type { get; set; }
    public string? OptionsJson { get; set; }
    public bool IsRequired { get; set; } = true;
}
