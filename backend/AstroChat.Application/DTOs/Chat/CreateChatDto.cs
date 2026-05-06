namespace AstroChat.Application.DTOs.Chat;

public class CreateChatDto
{
    public Guid? PreferredAstrologerId { get; set; }   // null = auto-assign
    public string? Topic { get; set; }
}