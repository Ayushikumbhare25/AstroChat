using System.Security.Claims;
using AstroChat.Application.DTOs.Chat;
using AstroChat.Application.Interfaces;
using AstroChat.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using AstroChat.API.Services;
using AstroChat.Domain.Enums;

namespace AstroChat.API.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private readonly IChatService        _chatService;
    private readonly IAstrologerService  _astrologerService;
    private readonly AppDbContext        _db;
    private readonly ILogger<ChatHub>   _logger;
    private readonly IHandoverService _handoverService;
    private readonly IServiceScopeFactory _scopeFactory;

    // In-memory connection tracking (use Redis for production multi-server)
    private static readonly Dictionary<string, Guid> _connectionToUser = new();
    private static readonly Dictionary<Guid, HashSet<string>> _userToConnections = new();

    public ChatHub(
        IChatService chatService,
        IAstrologerService astrologerService,
        AppDbContext db,
        ILogger<ChatHub> logger,
        IHandoverService handoverService,
        IServiceScopeFactory scopeFactory)
    {
        _chatService       = chatService;
        _astrologerService = astrologerService;
        _db                = db;
        _logger            = logger;
        _handoverService = handoverService;
        _scopeFactory = scopeFactory;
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
            if (!_userToConnections.ContainsKey(userId))
            {
                _userToConnections[userId] = new HashSet<string>();
            }
            _userToConnections[userId].Add(Context.ConnectionId);
        }

        // Astrologers join a shared group
        if (role == "Astrologer")
        {
            await Groups.AddToGroupAsync(
                Context.ConnectionId,
                "Astrologers");

            var astrologerId = await ResolveAstrologerIdAsync();
            if (astrologerId.HasValue)
            {
                var astrologer = await _db.Astrologers
                    .FirstOrDefaultAsync(a => a.Id == astrologerId.Value);

                if (astrologer != null)
                {
                    astrologer.Status = AstrologerStatus.Online;
                    astrologer.SignalRConnectionId = Context.ConnectionId;
                    astrologer.StatusUpdatedAt = DateTime.UtcNow;

                    await _db.SaveChangesAsync();

                    _logger.LogInformation(
                        "Astrologer {AstrologerId} connected online for user {UserId} with SignalR id {ConnId}",
                        astrologerId,
                        userId,
                        Context.ConnectionId);

                    // Check for any queued chats and assign them to this astrologer
                    _ = Task.Run(async () =>
                    {
                        await _handoverService.AssignQueuedChatsAsync(astrologerId.Value);
                    });
                }
                else
                {
                    _logger.LogWarning(
                        "Connected astrologer {AstrologerId} for user {UserId} not found in database.",
                        astrologerId,
                        userId);
                }
            }
            else
            {
                _logger.LogWarning(
                    "Astrologer connected but no astrologer profile could be resolved for user {UserId}. ConnectionId={ConnId}",
                    userId,
                    Context.ConnectionId);
            }
        }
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
            if (_userToConnections.ContainsKey(userId))
            {
                _userToConnections[userId].Remove(Context.ConnectionId);
                if (_userToConnections[userId].Count == 0)
                {
                    _userToConnections.Remove(userId);
                }
            }
        }

        // If astrologer disconnects — check if all connections are gone
        if (role == "Astrologer")
        {
            var astrologerId = await ResolveAstrologerIdAsync();

            if (!astrologerId.HasValue)
            {
                _logger.LogWarning(
                    "Astrologer disconnected with missing or invalid astrologer profile. UserId: {UserId}",
                    userId);
            }
            else
            {
                using (var scope = _scopeFactory.CreateScope())
                {
                    var scopedDb = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                    var scopedLogger = scope.ServiceProvider.GetRequiredService<ILogger<ChatHub>>();

                    var astrologer = await scopedDb.Astrologers
                        .FirstOrDefaultAsync(a => a.Id == astrologerId.Value);

                    if (astrologer != null)
                    {
                        // Check if astrologer still has active connections
                        bool hasActiveConnections;
                        lock (_connectionToUser)
                        {
                            hasActiveConnections = _userToConnections.ContainsKey(userId) && _userToConnections[userId].Count > 0;
                        }

                        if (!hasActiveConnections)
                        {
                            // No more connections - schedule offline/handover after a short grace period
                            scopedLogger.LogInformation(
                                "HANDOVER_DEBUG: Astrologer {AstrologerId} fully disconnected (no active connections). Waiting for reconnect before handover...",
                                astrologerId.Value);

                            _ = Task.Run(async () =>
                            {
                                await Task.Delay(TimeSpan.FromSeconds(5));

                                bool stillDisconnected;
                                lock (_connectionToUser)
                                {
                                    stillDisconnected = !(_userToConnections.ContainsKey(userId) && _userToConnections[userId].Count > 0);
                                }

                                if (!stillDisconnected)
                                {
                                    scopedLogger.LogInformation(
                                        "HANDOVER_DEBUG: Astrologer {AstrologerId} reconnected before handover. Skipping offline processing.",
                                        astrologerId.Value);
                                    return;
                                }

                                using var retryScope = _scopeFactory.CreateScope();
                                var retryDb = retryScope.ServiceProvider.GetRequiredService<AppDbContext>();
                                var retryLogger = retryScope.ServiceProvider.GetRequiredService<ILogger<ChatHub>>();
                                var retryHandover = retryScope.ServiceProvider.GetRequiredService<IHandoverService>();

                                var retryAstrologer = await retryDb.Astrologers
                                    .FirstOrDefaultAsync(a => a.Id == astrologerId.Value);

                                if (retryAstrologer == null)
                                {
                                    retryLogger.LogWarning(
                                        "HANDOVER_DEBUG: Astrologer {AstrologerId} not found during offline retry.",
                                        astrologerId.Value);
                                    return;
                                }

                                lock (_connectionToUser)
                                {
                                    stillDisconnected = !(_userToConnections.ContainsKey(userId) && _userToConnections[userId].Count > 0);
                                }

                                if (!stillDisconnected)
                                {
                                    retryLogger.LogInformation(
                                        "HANDOVER_DEBUG: Astrologer {AstrologerId} reconnected after delay. No handover needed.",
                                        astrologerId.Value);
                                    return;
                                }

                                retryAstrologer.Status = AstrologerStatus.Offline;
                                retryAstrologer.SignalRConnectionId = null;
                                retryAstrologer.LastSeenAt = DateTime.UtcNow;
                                await retryDb.SaveChangesAsync();

                                retryLogger.LogInformation(
                                    "HANDOVER_DEBUG: Astrologer {AstrologerId} confirmed offline after delay. Starting handover...",
                                    astrologerId.Value);

                                await retryHandover.HandleAstrologerDisconnectAsync(astrologerId.Value);
                            });
                        }
                        else
                        {
                            // Still has other connections - update to latest connection ID
                            string latestConnectionId;
                            lock (_connectionToUser)
                            {
                                latestConnectionId = _userToConnections[userId].Last();
                            }
                            astrologer.SignalRConnectionId = latestConnectionId;
                            await scopedDb.SaveChangesAsync();

                            scopedLogger.LogInformation(
                                "HANDOVER_DEBUG: Astrologer {AstrologerId} disconnected one connection but still has {ConnectionCount} active connections. Updated SignalRConnectionId to {LatestConnId}",
                                astrologerId.Value,
                                _userToConnections[userId].Count,
                                latestConnectionId);
                        }
                    }
                }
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

        var chat = await _db.Chats
            .Include(c => c.CurrentAstrologer)
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        if (chat is null || chat.CurrentAstrologerId != astrologerId)
        {
            await Clients.Caller.SendAsync("Error", "Chat not available.");
            return;
        }

        await _handoverService.ManualHandoverAsync(chatId, "Rejected");

        chat = await _db.Chats
            .Include(c => c.CurrentAstrologer)
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        if (chat?.CurrentAstrologerId.HasValue == true)
        {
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
                        Summary  = chat.AiSummary,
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

        var chat = await _db.Chats
            .Include(c => c.User)
            .Include(c => c.CurrentAstrologer)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        if (chat is null || chat.CurrentAstrologerId != astrologerId)
        {
            await Clients.Caller.SendAsync("Error", "Chat not available.");
            return;
        }

        await _handoverService.ManualHandoverAsync(chatId, reason);

        chat = await _db.Chats
            .Include(c => c.User)
            .Include(c => c.CurrentAstrologer)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        await Clients.Group($"chat:{chatId}").SendAsync("ChatHandedOver", new
        {
            ChatId          = chatId,
            Summary         = chat?.AiSummary,
            NewAstrologer   = chat?.CurrentAstrologer?.DisplayName,
            Reason          = reason
        });

        if (chat?.CurrentAstrologer is not null)
        {
            var newConnId = GetConnectionIdForUser(chat.CurrentAstrologer.UserId);
            if (newConnId is not null)
            {
                await Clients.Client(newConnId).SendAsync("NewChatHandover", new
                {
                    ChatId   = chatId,
                    Summary  = chat.AiSummary,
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
    private async Task<Guid?> ResolveAstrologerIdAsync()
    {
        var userId = GetUserId();
        var astrologerIdClaim = Context.User?.FindFirst("AstrologerId")?.Value;

        if (Guid.TryParse(astrologerIdClaim, out var claimedAstrologerId))
        {
            var astrologer = await _db.Astrologers
                .FirstOrDefaultAsync(a => a.Id == claimedAstrologerId);

            if (astrologer != null)
            {
                if (astrologer.UserId != userId)
                {
                    _logger.LogWarning(
                        "AstrologerId claim {ClaimedAstrologerId} is associated with different user {AstrologerUserId} than current user {UserId}. Falling back to user lookup.",
                        claimedAstrologerId,
                        astrologer.UserId,
                        userId);
                }
                else
                {
                    _logger.LogInformation(
                        "Resolved astrologer {AstrologerId} by claim for user {UserId}.",
                        claimedAstrologerId,
                        userId);
                    return claimedAstrologerId;
                }
            }
            else
            {
                _logger.LogWarning(
                    "AstrologerId claim {ClaimedAstrologerId} does not match any astrologer record. Falling back to user lookup.",
                    claimedAstrologerId);
            }
        }

        var fallbackAstrologer = await _db.Astrologers
            .FirstOrDefaultAsync(a => a.UserId == userId);

        if (fallbackAstrologer != null)
        {
            _logger.LogInformation(
                "Resolved astrologer {AstrologerId} by user id {UserId} after claim fallback.",
                fallbackAstrologer.Id,
                userId);
            return fallbackAstrologer.Id;
        }

        _logger.LogWarning(
            "Unable to resolve astrologer profile for user {UserId}.",
            userId);
        return null;
    }

    private Guid GetUserId()
        => Guid.Parse(Context.User!.FindFirst(ClaimTypes.NameIdentifier)!.Value);

    private string GetUserRole()
        => Context.User?.FindFirst(ClaimTypes.Role)?.Value ?? "User";

    private static string? GetConnectionIdForUser(Guid userId)
    {
        lock (_connectionToUser)
        {
            return _userToConnections.TryGetValue(userId, out var connections) && connections.Count > 0
                ? connections.Last() : null;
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
