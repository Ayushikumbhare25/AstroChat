using AstroChat.Domain.Enums;

namespace AstroChat.Domain.Entities;

public class Chat
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public Guid? CurrentAstrologerId { get; set; }
    public ChatStatus Status { get; set; } = ChatStatus.Pending;
    public string? Topic { get; set; }
    public string? AiSummary { get; set; }           // Generated on handover
    public bool IsAiAssisted { get; set; } = false;
    public DateTime? StartedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
    public Astrologer? CurrentAstrologer { get; set; }
    public ICollection<Message> Messages { get; set; } = new List<Message>();
    public ICollection<ChatAssignment> Assignments { get; set; } = new List<ChatAssignment>();
}