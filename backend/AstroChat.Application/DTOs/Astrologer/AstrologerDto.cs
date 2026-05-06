namespace AstroChat.Application.DTOs.Astrologer;

public class AstrologerDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public List<string> Specializations { get; set; } = new();
    public List<string> Languages { get; set; } = new();
    public decimal Rating { get; set; }
    public string Status { get; set; } = string.Empty;
    public int ActiveChatCount { get; set; }
    public int MaxConcurrentChats { get; set; }
    public bool IsAvailable => Status == "Online" && ActiveChatCount < MaxConcurrentChats;
}