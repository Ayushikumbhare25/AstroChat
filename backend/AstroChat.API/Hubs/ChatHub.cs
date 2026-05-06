using System.Security.Claims;
using AstroChat.Application.DTOs.Chat;
using AstroChat.Application.Interfaces;
using AstroChat.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace AstroChat.API.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private readonly IChatService        _chatService;
    private readonly IAstrologerService  _astrologerService;
    private readonly AppDbContext        _db;
    private readonly ILogger<ChatHub>   _logger;

    // In-memory connection tracking (use Redis for production multi-server)
    private static readonly Dictionary<string, Guid> _connectionToUser = new();
    private static readonly Dictionary<Guid, string> _userToConnection = new();

    public ChatHub(
        IChatService chatService,
        IAstrologerService astrologerService,
        AppDbContext db,
        ILogger<ChatHub> logger)
    {
        _chatService       = chatService;
        _astrologerService = astrologerService;
        _db                = db;
        _logger            = logger;
    }

    // -------------------------------------------------------
    // Connection lifecycle
    // -------------------------------------------------------
    public override async Task OnConnectedAsync()
    {
        var userId = GetUserId();
        var role   = GetUserRole();

        lock (_connectionToUser)
        {
            _connectionToUser[Context.ConnectionId] = userId;
            _userToConnection[userId]               = Context.ConnectionId;
        }

        // Astrologers join a shared group
        if (role == "Astrologer")
            await Groups.AddToGroupAsync(Context.ConnectionId, "Astrologers");

        _logger.LogInformation(
            "User {UserId} ({Role}) connected: {ConnId}",
            userId, role, Context.ConnectionId);

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = GetUserId();
        var role   = GetUserRole();

        lock (_connectionToUser)
        {
            _connectionToUser.Remove(Context.ConnectionId);
            _userToConnection.Remove(userId);
        }

        // If astrologer disconnects — set offline
        if (role == "Astrologer")
        {
            var astrologerIdClaim = Context.User?
                .FindFirst("AstrologerId")?.Value;

            if (Guid.TryParse(astrologerIdClaim, out var astrologerId))
            {
                await _astrologerService.UpdateStatusAsync(astrologerId, "Offline");
                await Clients.All.SendAsync(
                    "AstrologerStatusChanged",
                    astrologerId, "Offline");
            }
        }

        await base.OnDisconnectedAsync(exception);
    }

    // -------------------------------------------------------
    // Join a specific chat room
    // Both user and astrologer call this
    // -------------------------------------------------------
    public async Task JoinChat(Guid chatId)
    {
        var userId = GetUserId();
        var chat   = await _db.Chats
            .Include(c => c.CurrentAstrologer)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        if (chat is null)
        {
            await Clients.Caller.SendAsync("Error", "Chat not found.");
            return;
        }

        // Security check — only participants can join
        var isUser       = chat.UserId == userId;
        var astrologer   = chat.CurrentAstrologer;
        var isAstrologer = astrologer?.UserId == userId;

        if (!isUser && !isAstrologer)
        {
            await Clients.Caller.SendAsync("Error", "Access denied.");
            return;
        }

        var groupName = $"chat:{chatId}";
        await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
        _logger.LogInformation(
            "User {UserId} joined chat group {Group}", userId, groupName);
    }

    public async Task LeaveChat(Guid chatId)
    {
        await Groups.RemoveFromGroupAsync(
            Context.ConnectionId, $"chat:{chatId}");
    }

    // -------------------------------------------------------
    // Send message — real-time broadcast to chat room
    // -------------------------------------------------------
    // public async Task SendMessage(SendMessageHubDto dto)
    // {
    //     var senderId   = GetUserId();
    //     var senderRole = GetUserRole();

    //     try
    //     {
    //         var message = await _chatService.SendMessageAsync(
    //             dto.ChatId, senderId, senderRole,
    //             dto.Content, dto.MessageType ?? "Text");

    //         // Broadcast to everyone in the chat room
    //         await Clients.Group($"chat:{dto.ChatId}")
    //             .SendAsync("ReceiveMessage", message);
    //     }
    //     catch (Exception ex)
    //     {
    //         _logger.LogError(ex, "SendMessage failed");
    //         await Clients.Caller.SendAsync("Error", ex.Message);
    //     }
    // }

    public async Task SendMessage(SendMessageHubDto dto)
{
    var senderId   = GetUserId();
    var senderRole = GetUserRole();

    try
    {
        var message = await _chatService.SendMessageAsync(new SendMessageDto
        {
            ChatId = dto.ChatId,
            SenderId = senderId,
            SenderRole = senderRole,
            Content = dto.Content,
            MessageType = dto.MessageType ?? "Text"
        });

        // Broadcast to everyone in the chat room
        await Clients.Group($"chat:{dto.ChatId}")
            .SendAsync("ReceiveMessage", message);
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "SendMessage failed");
        await Clients.Caller.SendAsync("Error", ex.Message);
    }
}

    // -------------------------------------------------------
    // Typing indicators (no DB persistence — purely real-time)
    // -------------------------------------------------------
    public async Task StartTyping(Guid chatId)
    {
        var userId   = GetUserId();
        var username = Context.User?.FindFirst(ClaimTypes.Name)?.Value;

        await Clients.OthersInGroup($"chat:{chatId}")
            .SendAsync("UserTyping", new
            {
                UserId   = userId,
                Username = username,
                IsTyping = true
            });
    }

    public async Task StopTyping(Guid chatId)
    {
        var userId = GetUserId();

        await Clients.OthersInGroup($"chat:{chatId}")
            .SendAsync("UserTyping", new
            {
                UserId   = userId,
                IsTyping = false
            });
    }

    // -------------------------------------------------------
    // Mark messages as read — read receipts
    // -------------------------------------------------------
    public async Task MarkAsRead(Guid chatId)
    {
        var userId = GetUserId();
        await _chatService.MarkMessagesReadAsync(chatId, userId);

        await Clients.OthersInGroup($"chat:{chatId}")
            .SendAsync("MessagesRead", new
            {
                ChatId = chatId,
                UserId = userId,
                ReadAt = DateTime.UtcNow
            });
    }

    // -------------------------------------------------------
    // Astrologer updates their status (Online/Offline/Busy)
    // -------------------------------------------------------
    public async Task UpdateMyStatus(string status)
    {
        var role             = GetUserRole();
        var astrologerIdStr  = Context.User?.FindFirst("AstrologerId")?.Value;

        if (role != "Astrologer" || !Guid.TryParse(astrologerIdStr, out var astrologerId))
        {
            await Clients.Caller.SendAsync("Error", "Only astrologers can update status.");
            return;
        }

        await _astrologerService.UpdateStatusAsync(astrologerId, status);

        // Notify ALL connected clients about status change
        await Clients.All.SendAsync("AstrologerStatusChanged", new
        {
            AstrologerId = astrologerId,
            Status       = status
        });

        _logger.LogInformation(
            "Astrologer {Id} changed status to {Status}", astrologerId, status);
    }

    // -------------------------------------------------------
    // Astrologer accepts or rejects an incoming chat
    // -------------------------------------------------------
    public async Task AcceptChat(Guid chatId)
    {
        var astrologerIdStr = Context.User?.FindFirst("AstrologerId")?.Value;
        if (!Guid.TryParse(astrologerIdStr, out var astrologerId))
            return;

        var chat = await _db.Chats
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        if (chat is null || chat.CurrentAstrologerId != astrologerId)
        {
            await Clients.Caller.SendAsync("Error", "Chat not available.");
            return;
        }

        // Notify user that astrologer accepted
        var userConnId = GetConnectionIdForUser(chat.UserId);
        if (userConnId is not null)
        {
            await Clients.Client(userConnId).SendAsync("ChatAccepted", new
            {
                ChatId         = chatId,
                AstrologerId   = astrologerId,
                AstrologerName = (await _db.Astrologers
                    .FindAsync(astrologerId))?.DisplayName
            });
        }

        await Clients.Caller.SendAsync("ChatAcceptedConfirm", chatId);
    }

    public async Task RejectChat(Guid chatId)
    {
        var astrologerIdStr = Context.User?.FindFirst("AstrologerId")?.Value;
        if (!Guid.TryParse(astrologerIdStr, out var astrologerId))
            return;

        // Trigger handover to find next astrologer
        var summary = await _chatService.HandoverChatAsync(
            chatId, astrologerId, "Rejected");

        var chat = await _db.Chats
            .Include(c => c.CurrentAstrologer)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        if (chat?.CurrentAstrologerId.HasValue == true)
        {
            // Notify new astrologer
            var newAstrologer = await _db.Astrologers
                .Include(a => a.User)
                .FirstOrDefaultAsync(a => a.Id == chat.CurrentAstrologerId);

            if (newAstrologer is not null)
            {
                var connId = GetConnectionIdForUser(newAstrologer.UserId);
                if (connId is not null)
                {
                    await Clients.Client(connId).SendAsync("NewChatHandover", new
                    {
                        ChatId   = chatId,
                        Summary  = summary,
                        UserName = chat.User?.Username
                    });
                }
            }
        }
    }

    // -------------------------------------------------------
    // Chat handover triggered by astrologer
    // -------------------------------------------------------
    public async Task HandoverChat(Guid chatId, string reason)
    {
        var astrologerIdStr = Context.User?.FindFirst("AstrologerId")?.Value;
        if (!Guid.TryParse(astrologerIdStr, out var astrologerId))
            return;

        var summary = await _chatService.HandoverChatAsync(
            chatId, astrologerId, reason);

        var chat = await _db.Chats
            .Include(c => c.User)
            .Include(c => c.CurrentAstrologer)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        // Notify the chat room about handover
        await Clients.Group($"chat:{chatId}").SendAsync("ChatHandedOver", new
        {
            ChatId          = chatId,
            Summary         = summary,
            NewAstrologer   = chat?.CurrentAstrologer?.DisplayName,
            Reason          = reason
        });

        // Notify new astrologer if online
        if (chat?.CurrentAstrologer is not null)
        {
            var newConnId = GetConnectionIdForUser(chat.CurrentAstrologer.UserId);
            if (newConnId is not null)
            {
                await Clients.Client(newConnId).SendAsync("NewChatHandover", new
                {
                    ChatId   = chatId,
                    Summary  = summary,
                    UserName = chat.User?.Username,
                    Country  = chat.User?.CountryName
                });

                // Auto-join new astrologer to the chat group
                await Groups.AddToGroupAsync(newConnId, $"chat:{chatId}");
            }
        }
    }

    // -------------------------------------------------------
    // Helpers
    // -------------------------------------------------------
    private Guid GetUserId()
        => Guid.Parse(Context.User!.FindFirst(ClaimTypes.NameIdentifier)!.Value);

    private string GetUserRole()
        => Context.User?.FindFirst(ClaimTypes.Role)?.Value ?? "User";

    private static string? GetConnectionIdForUser(Guid userId)
    {
        lock (_connectionToUser)
        {
            return _userToConnection.TryGetValue(userId, out var connId)
                ? connId : null;
        }
    }
}

// DTO for hub message
public class SendMessageHubDto
{
    public Guid ChatId { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? MessageType { get; set; }
}
