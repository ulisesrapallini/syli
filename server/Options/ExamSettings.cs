namespace Server.Options;

public class ExamSettings
{
    public const string SectionName = "ExamSettings";

    public int DurationMinutes { get; set; } = 30;
    public int MaxInfractions { get; set; } = 3;
    public bool InvalidateOnFirstBlur { get; set; }
    public bool AllowCopyPaste { get; set; }
    public int AutoSaveIntervalSeconds { get; set; } = 20;
    public string ValidExamToken { get; set; } = "EXAM-2026";
}
