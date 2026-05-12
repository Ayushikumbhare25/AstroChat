using AstroChat.Domain.Enums;// DTOs/HandoverDTOs.cs

public class AstrologerHandoverDto
{
    public Guid ChatId { get; set; }
    public Guid NewAstrologerId { get; set; }
    public string NewAstrologerName { get; set; }
    public string NewAstrologerImage { get; set; }
    public string NewAstrologerSpecialization { get; set; }
    public string AISummary { get; set; }
    public DateTime HandedOverAt { get; set; }
}

public class SystemMessageDto
{
    public Guid ChatId { get; set; }
    public string Content { get; set; }
    public string Type { get; set; }
    public DateTime SentAt { get; set; }
}

public class ChatMessageDto
{
    public Guid Id { get; set; }
    public Guid ChatId { get; set; }
    public Guid SenderId { get; set; }
    public string SenderName { get; set; }
    public string SenderRole { get; set; }
    public string Content { get; set; }
    public string Type { get; set; }
    public DateTime SentAt { get; set; }
}

public class ActiveChatDto
{
    public Guid ChatId { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; }
    public Guid CurrentAstrologerId { get; set; }
    public string AISummary { get; set; }
    public List<ChatMessageDto> RecentMessages { get; set; }
}
