using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Server.Data;
using Server.DTOs;
using Server.Models;
using Server.Options;

namespace Server.Controllers;

[ApiController]
[Route("api/exam")]
public class ExamController(ExamDbContext db, IOptions<ExamSettings> settingsOpt) : ControllerBase
{
    private readonly ExamSettings _settings = settingsOpt.Value;

    [HttpPost("start")]
    public async Task<ActionResult<StartExamResponse>> StartExam([FromBody] StartExamRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.FullName) || string.IsNullOrWhiteSpace(request.Identifier) || string.IsNullOrWhiteSpace(request.ExamToken))
        {
            return BadRequest("Debe completar todos los campos.");
        }

        if (!string.Equals(request.ExamToken.Trim(), _settings.ValidExamToken, StringComparison.OrdinalIgnoreCase))
        {
            return Unauthorized("Token de examen inválido.");
        }

        var session = new StudentExamSession
        {
            Id = Guid.NewGuid(),
            FullName = request.FullName.Trim(),
            Identifier = request.Identifier.Trim(),
            ExamToken = request.ExamToken.Trim(),
            StartedAtUtc = DateTime.UtcNow
        };

        db.Sessions.Add(session);
        await db.SaveChangesAsync();

        return Ok(new StartExamResponse(session.Id, session.StartedAtUtc, _settings.DurationMinutes, _settings.MaxInfractions, _settings.AllowCopyPaste, _settings.AutoSaveIntervalSeconds));
    }

    [HttpGet("{sessionId:guid}")]
    public async Task<ActionResult<SessionDto>> GetSession(Guid sessionId)
    {
        var session = await db.Sessions.Include(s => s.Answers).Include(s => s.AuditEvents).FirstOrDefaultAsync(s => s.Id == sessionId);
        if (session is null) return NotFound();

        var questions = await db.Questions.OrderBy(q => q.Id).ToListAsync();
        return Ok(ToSessionDto(session, questions));
    }

    [HttpPost("{sessionId:guid}/answer")]
    public async Task<IActionResult> SaveAnswer(Guid sessionId, [FromBody] AnswerRequest request)
    {
        var session = await db.Sessions.FindAsync(sessionId);
        if (session is null) return NotFound();
        if (session.Status != SessionStatus.InProgress) return Conflict("La sesión ya no admite cambios.");
        await UpsertAnswer(sessionId, request);
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{sessionId:guid}/autosave")]
    public async Task<IActionResult> Autosave(Guid sessionId, [FromBody] AutosaveRequest request)
    {
        var session = await db.Sessions.FindAsync(sessionId);
        if (session is null) return NotFound();
        if (session.Status != SessionStatus.InProgress) return Conflict("La sesión ya no admite cambios.");

        foreach (var answer in request.Answers)
        {
            await UpsertAnswer(sessionId, answer);
        }

        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{sessionId:guid}/audit-event")]
    public async Task<ActionResult<object>> RegisterAuditEvent(Guid sessionId, [FromBody] AuditEventRequest request)
    {
        var session = await db.Sessions.FindAsync(sessionId);
        if (session is null) return NotFound();
        if (session.Status != SessionStatus.InProgress) return Ok(new { session.Status, session.InfractionCount });

        db.AuditEvents.Add(new AuditEvent
        {
            SessionId = sessionId,
            EventType = request.EventType,
            Details = request.Details,
            TimestampUtc = request.TimestampUtc == default ? DateTime.UtcNow : request.TimestampUtc,
            CountsAsInfraction = request.CountsAsInfraction
        });

        if (request.CountsAsInfraction)
        {
            session.InfractionCount += 1;

            var invalidateByCount = session.InfractionCount >= _settings.MaxInfractions;
            var invalidateByBlur = _settings.InvalidateOnFirstBlur && string.Equals(request.EventType, "blur", StringComparison.OrdinalIgnoreCase);

            if (invalidateByCount || invalidateByBlur)
            {
                session.Status = SessionStatus.Invalidated;
                session.FinishedAtUtc = DateTime.UtcNow;
                session.FinalNote = invalidateByBlur
                    ? "Invalidado por regla de primer blur."
                    : "Invalidado por exceso de infracciones.";
            }
        }

        await db.SaveChangesAsync();
        return Ok(new { session.Status, session.InfractionCount, session.FinalNote });
    }

    [HttpPost("{sessionId:guid}/finish")]
    public async Task<IActionResult> Finish(Guid sessionId, [FromBody] FinishRequest request)
    {
        var session = await db.Sessions.FindAsync(sessionId);
        if (session is null) return NotFound();
        if (session.Status != SessionStatus.InProgress) return Conflict("La sesión no está en curso.");

        foreach (var answer in request.Answers)
        {
            await UpsertAnswer(sessionId, answer);
        }

        session.Status = SessionStatus.Finished;
        session.FinishedAtUtc = DateTime.UtcNow;
        session.FinalNote = "Finalizado por el alumno.";

        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{sessionId:guid}/invalidate")]
    public async Task<IActionResult> Invalidate(Guid sessionId, [FromBody] InvalidateRequest request)
    {
        var session = await db.Sessions.FindAsync(sessionId);
        if (session is null) return NotFound();
        if (session.Status != SessionStatus.InProgress) return Conflict("La sesión no está en curso.");

        session.Status = SessionStatus.Invalidated;
        session.FinishedAtUtc = DateTime.UtcNow;
        session.FinalNote = request.Reason;
        await db.SaveChangesAsync();
        return Ok();
    }

    private async Task UpsertAnswer(Guid sessionId, AnswerRequest request)
    {
        var answer = await db.Answers.FirstOrDefaultAsync(a => a.SessionId == sessionId && a.QuestionId == request.QuestionId);
        if (answer is null)
        {
            db.Answers.Add(new Answer
            {
                SessionId = sessionId,
                QuestionId = request.QuestionId,
                Response = request.Response,
                UpdatedAtUtc = DateTime.UtcNow
            });
            return;
        }

        answer.Response = request.Response;
        answer.UpdatedAtUtc = DateTime.UtcNow;
    }

    private SessionDto ToSessionDto(StudentExamSession session, List<Question> questions)
    {
        return new SessionDto(
            session.Id,
            session.FullName,
            session.Identifier,
            session.Status,
            session.StartedAtUtc,
            session.FinishedAtUtc,
            session.InfractionCount,
            _settings.DurationMinutes,
            _settings.MaxInfractions,
            questions.Select(q => new QuestionDto(q.Id, q.Prompt, q.Type, ParseOptions(q.OptionsJson))).ToList(),
            session.Answers.Select(a => new AnswerDto(a.QuestionId, a.Response, a.UpdatedAtUtc)).ToList(),
            session.AuditEvents.OrderBy(a => a.TimestampUtc).Select(a => new AuditEventDto(a.EventType, a.Details, a.TimestampUtc, a.CountsAsInfraction)).ToList()
        );
    }

    private static string[] ParseOptions(string? optionsJson)
    {
        if (string.IsNullOrWhiteSpace(optionsJson)) return [];
        try
        {
            return System.Text.Json.JsonSerializer.Deserialize<string[]>(optionsJson) ?? [];
        }
        catch
        {
            return [];
        }
    }
}
