using AstroChat.Application.DTOs.Chat;
using AstroChat.Domain.Entities;

namespace AstroChat.Application.Interfaces;

public interface IChatService
{
    Task<ChatDto> CreateChatAsync(Guid userId, CreateChatDto dto);
    Task<ChatDto> GetChatAsync(Guid chatId);
    Task<List<ChatDto>> GetUserChatsAsync(Guid userId);
    Task<List<ChatDto>> GetAstrologerChatsAsync(Guid astrologerId, string? status = null);
    Task<MessageDto> SendMessageAsync(SendMessageDto dto);

    Task MarkMessagesReadAsync(Guid chatId, Guid userId);
    Task<string> HandoverChatAsync(Guid chatId, Guid fromAstrologerId, string reason);
    Task CloseChatAsync(Guid chatId);

}