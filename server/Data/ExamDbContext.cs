using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Server.Models;

namespace Server.Data;

public class ExamDbContext(DbContextOptions<ExamDbContext> options) : DbContext(options)
{
    public DbSet<StudentExamSession> Sessions => Set<StudentExamSession>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<Answer> Answers => Set<Answer>();
    public DbSet<AuditEvent> AuditEvents => Set<AuditEvent>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Answer>()
            .HasIndex(a => new { a.SessionId, a.QuestionId })
            .IsUnique();

        modelBuilder.Entity<Question>().HasData(
            new Question
            {
                Id = 1,
                Prompt = "¿Cuál es el propósito principal de la capa de auditoría en una web de examen?",
                Type = QuestionType.MultipleChoice,
                OptionsJson = JsonSerializer.Serialize(new[]
                {
                    "Bloquear completamente el sistema operativo",
                    "Registrar evidencias y eventos de comportamiento",
                    "Aumentar la velocidad de internet",
                    "Evitar todo tipo de copia con garantías absolutas"
                })
            },
            new Question
            {
                Id = 2,
                Prompt = "Una webapp puede garantizar bloqueo total del equipo del estudiante.",
                Type = QuestionType.TrueFalse,
                OptionsJson = JsonSerializer.Serialize(new[] { "Verdadero", "Falso" })
            },
            new Question
            {
                Id = 3,
                Prompt = "Menciona una acción recomendada para reforzar supervisión más allá de la webapp.",
                Type = QuestionType.ShortAnswer
            }
        );
    }
}
