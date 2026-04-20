using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;

namespace Server.Controllers;

[ApiController]
[Route("api/admin")]
public class AdminController(ExamDbContext db) : ControllerBase
{
    [HttpGet("sessions")]
    public async Task<ActionResult<List<AdminSessionSummaryDto>>> GetSessions()
    {
        var sessions = await db.Sessions
            .OrderByDescending(s => s.StartedAtUtc)
            .Select(s => new AdminSessionSummaryDto(s.Id, s.FullName, s.Identifier, s.Status, s.InfractionCount, s.StartedAtUtc, s.FinishedAtUtc))
            .ToListAsync();

        return Ok(sessions);
    }

    [HttpGet("sessions/{sessionId:guid}")]
    public async Task<IActionResult> GetSessionDetail(Guid sessionId)
    {
        var session = await db.Sessions
            .Include(s => s.Answers)
            .Include(s => s.AuditEvents)
            .FirstOrDefaultAsync(s => s.Id == sessionId);

        if (session is null) return NotFound();

        var questions = await db.Questions.ToListAsync();
        var response = new
        {
            session.Id,
            session.FullName,
            session.Identifier,
            session.Status,
            session.InfractionCount,
            session.StartedAtUtc,
            session.FinishedAtUtc,
            session.FinalNote,
            Answers = session.Answers.Select(a => new
            {
                a.QuestionId,
                Question = questions.FirstOrDefault(q => q.Id == a.QuestionId)?.Prompt,
                a.Response,
                a.UpdatedAtUtc
            }),
            AuditEvents = session.AuditEvents.OrderBy(a => a.TimestampUtc)
        };

        return Ok(response);
    }
}
