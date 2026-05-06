namespace AstroChat.Application.DTOs.Chat;

public class SendMessageDto
{
    public Guid ChatId { get; set; }
    public string Content { get; set; } = "";
    public Guid SenderId { get; set; }          
    public string SenderRole { get; set; } = "";  
    public string MessageType { get; set; } = "Text";
}