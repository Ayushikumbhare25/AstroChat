using AstroChat.Domain.Enums;

namespace AstroChat.Domain.Entities;

public class Message
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ChatId { get; set; }
    public Guid SenderId { get; set; }
    public string SenderRole { get; set; } = "User";   // User | Astrologer | System | AI
    public string Content { get; set; } = string.Empty;
    // public MessageType MessageType { get; set; } = MessageType.Text; 
     public string MessageType { get; set; } = "Text";              //ayushiaman   // Text | System | AI   
    public bool IsRead { get; set; } = false;
    public bool IsAiGenerated { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Chat Chat { get; set; } = null!;
    public User Sender { get; set; } = null!;
    
}
