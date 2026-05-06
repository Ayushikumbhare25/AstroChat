namespace AstroChat.Domain.Entities;

public class ChatAssignment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ChatId { get; set; }
    public Guid AstrologerId { get; set; }
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReleasedAt { get; set; }
    public string AssignmentReason { get; set; } = "AutoAssign"; // Manual | AutoAssign | Handover
    public string? ReleaseReason { get; set; }                    // Busy | Offline | Transferred
    public string? SummaryAtHandover { get; set; }                // AI summary for new astrologer

    // Navigation
    public Chat Chat { get; set; } = null!;
    public Astrologer Astrologer { get; set; } = null!;
}