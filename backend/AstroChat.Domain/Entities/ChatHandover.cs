namespace AstroChat.Domain.Entities;   //ayushiaman

public class ChatHandover
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ChatId { get; set; }

    public Guid? FromAstrologerId { get; set; }

    public Guid? ToAstrologerId { get; set; }

    public string? AISummary { get; set; }

    public string? Reason { get; set; }

    public DateTime HandedOverAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Chat Chat { get; set; } = null!;

    public Astrologer? FromAstrologer { get; set; }

    public Astrologer? ToAstrologer { get; set; }
}