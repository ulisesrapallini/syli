namespace Server.Models;

public enum SessionStatus
{
    InProgress,
    Finished,
    Invalidated
}

public enum QuestionType
{
    MultipleChoice,
    TrueFalse,
    ShortAnswer
}
