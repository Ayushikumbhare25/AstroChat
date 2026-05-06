namespace AstroChat.Application.DTOs.Chat;

public class ChatDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string UserCountry { get; set; } = string.Empty;
    public Guid? CurrentAstrologerId { get; set; }
    public string? AstrologerName { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Topic { get; set; }
    public string? AiSummary { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<MessageDto> Messages { get; set; } = new();
}

public class MessageDto
{
    public Guid Id { get; set; }
    public Guid ChatId { get; set; }
    public Guid SenderId { get; set; }
    public string SenderName { get; set; } = string.Empty;
    public string SenderRole { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string MessageType { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public bool IsAiGenerated { get; set; }
    public DateTime CreatedAt { get; set; }
}