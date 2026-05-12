using AstroChat.Application.DTOs.Chat;
using AstroChat.Application.Interfaces;
using AstroChat.Domain.Entities;
using AstroChat.Domain.Enums;
using AstroChat.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AstroChat.Application.Services;

public class ChatService : IChatService
{
    private readonly AppDbContext _db;
    private readonly IAstrologerService _astrologerService;
    private readonly IAIService _aiService;

    public ChatService(
        AppDbContext db,
        IAstrologerService astrologerService,
        IAIService aiService)
    {
        _db = db;
        _astrologerService = astrologerService;
        _aiService = aiService;
    }

    // CREATE CHAT
    public async Task<ChatDto> CreateChatAsync(Guid userId, CreateChatDto dto)
    {
        var user = await _db.Users.FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");

        if (dto.PreferredAstrologerId.HasValue)
        {
            var existingWithAstrologer = await _db.Chats
                .Include(c => c.User)
                .Include(c => c.CurrentAstrologer)
                .Include(c => c.Messages)
                    .ThenInclude(m => m.Sender)
                .FirstOrDefaultAsync(c => c.UserId == userId
                    && c.CurrentAstrologerId == dto.PreferredAstrologerId
                    && c.Status != ChatStatus.Closed);

            if (existingWithAstrologer != null)
            {
                return MapToChatDto(existingWithAstrologer);
            }
        }
        else
        {
            var existingActiveChat = await _db.Chats
                .Include(c => c.User)
                .Include(c => c.CurrentAstrologer)
                .Include(c => c.Messages)
                    .ThenInclude(m => m.Sender)
                .FirstOrDefaultAsync(c => c.UserId == userId
                    && c.Status != ChatStatus.Closed);

            if (existingActiveChat != null)
            {
                return MapToChatDto(existingActiveChat);
            }
        }

        var chat = new Chat
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Topic = dto.Topic,
            Status = ChatStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        if (dto.PreferredAstrologerId.HasValue)
        {
            chat.CurrentAstrologerId = dto.PreferredAstrologerId.Value;
            chat.Status = ChatStatus.Active;
        }
        else
        {
            var best = await _astrologerService
                .FindBestAvailableAsync(user.CountryCode);

            if (best != null)
            {
                chat.CurrentAstrologerId = best.Id;
                chat.Status = ChatStatus.Active;
            }
            else
            {
                chat.Status = ChatStatus.Queued;
            }
        }

        _db.Chats.Add(chat);
        await _db.SaveChangesAsync();

        return await GetChatAsync(chat.Id);
    }

    // ✅ SEND MESSAGE (MAIN)
    public async Task<MessageDto> SendMessageAsync(
        Guid chatId,
        Guid senderId,
        string senderRole,
        string content,
        string messageType = "Text")
    {
        var message = new Message
        {
            Id = Guid.NewGuid(),
            ChatId = chatId,
            SenderId = senderId,
            SenderRole = senderRole,
            Content = content,
           MessageType = messageType,
           //MessageType = Enum.Parse<MessageType>(messageType),     //ayushiaman
            CreatedAt = DateTime.UtcNow
        };

        _db.Messages.Add(message);
        await _db.SaveChangesAsync();

        return new MessageDto
        {
            Id = message.Id,
            ChatId = message.ChatId,
            SenderId = message.SenderId,
            SenderRole = message.SenderRole,
            Content = message.Content,
            CreatedAt = message.CreatedAt
        };
    }

    //  SEND MESSAGE (DTO)
    public async Task<MessageDto> SendMessageAsync(SendMessageDto dto)
    {
        return await SendMessageAsync(
            dto.ChatId,
            dto.SenderId,
            dto.SenderRole,
            dto.Content
        );
    }

    // GET CHAT
    public async Task<ChatDto> GetChatAsync(Guid chatId)
    {
        var chat = await _db.Chats
            .Include(c => c.User)
            .Include(c => c.CurrentAstrologer)
            .Include(c => c.Messages)
                .ThenInclude(m => m.Sender)
            .FirstOrDefaultAsync(c => c.Id == chatId)
            ?? throw new KeyNotFoundException("Chat not found.");

        return MapToChatDto(chat);
    }

    public async Task<List<ChatDto>> GetUserChatsAsync(Guid userId)
    {
        var chats = await _db.Chats
            .Include(c => c.User)
            .Include(c => c.CurrentAstrologer)
            .Include(c => c.Messages)
            .Where(c => c.UserId == userId)
            .ToListAsync();

        return chats.Select(MapToChatDto).ToList();
    }

    public async Task<List<ChatDto>> GetAstrologerChatsAsync(Guid astrologerId, string? status)
    {
        var chats = await _db.Chats
            .Include(c => c.User)
            .Include(c => c.CurrentAstrologer)
            .Include(c => c.Messages)
            .Where(c => c.CurrentAstrologerId == astrologerId)
            .ToListAsync();

        return chats.Select(MapToChatDto).ToList();
    }

    public async Task MarkMessagesReadAsync(Guid chatId, Guid userId)
    {
        var messages = await _db.Messages
            .Where(m => m.ChatId == chatId && m.SenderId != userId)
            .ToListAsync();

        foreach (var m in messages)
        {
            m.IsRead = true;
        }

        await _db.SaveChangesAsync();
    }

    public async Task<string> HandoverChatAsync(Guid chatId, Guid fromAstrologerId, string reason)
    {
        return "Handover not implemented yet";
    }

    public async Task CloseChatAsync(Guid chatId)
    {
        var chat = await _db.Chats.FindAsync(chatId)
            ?? throw new KeyNotFoundException("Chat not found.");

        chat.Status = ChatStatus.Closed;
        await _db.SaveChangesAsync();
    }

    // ✅ HELPER
    private static ChatDto MapToChatDto(Chat chat) => new()
    {
        Id = chat.Id,
        UserId = chat.UserId,
        UserName = chat.User?.Username ?? "",
        CurrentAstrologerId = chat.CurrentAstrologerId,
        AstrologerName = chat.CurrentAstrologer?.DisplayName,
        Status = chat.Status.ToString(),
        Topic = chat.Topic,
        CreatedAt = chat.CreatedAt,
        Messages = chat.Messages
            .OrderBy(m => m.CreatedAt)
            .Select(m => new MessageDto
            {
                Id = m.Id,
                ChatId = m.ChatId,
                SenderId = m.SenderId,
                SenderName = m.Sender?.Username ?? "",
                SenderRole = m.SenderRole,
                Content = m.Content,
                CreatedAt = m.CreatedAt
            }).ToList()
    };
}