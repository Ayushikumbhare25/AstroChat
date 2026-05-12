using AstroChat.Domain.Enums;

namespace AstroChat.Domain.Entities;

public class Astrologer
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public List<string> Specializations { get; set; } = new();
    public List<string> Languages { get; set; } = new();
    public List<string> SupportedCountries { get; set; } = new();
    public decimal Rating { get; set; } = 5.0m;
    public int TotalSessions { get; set; } = 0;
    public int MaxConcurrentChats { get; set; } = 3;
    public int ActiveChatCount { get; set; } = 0;
    public AstrologerStatus Status { get; set; } = AstrologerStatus.Offline;
     public string? SignalRConnectionId { get; set; }         //ayushiaman
     public DateTime? LastSeenAt { get; set; }           //ayushiaman
    public DateTime? StatusUpdatedAt { get; set; }
    public bool IsVerified { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
    public ICollection<Chat> AssignedChats { get; set; } = new List<Chat>();
    public ICollection<ChatAssignment> ChatAssignments { get; set; } = new List<ChatAssignment>();
    public ICollection<Chat> CurrentChats { get; set; } = new List<Chat>();
}