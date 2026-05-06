using AstroChat.Domain.Entities;

namespace AstroChat.Application.Interfaces;

public interface IAIService
{
    Task<string> GenerateSummaryAsync(List<Message> messages, User user);
}