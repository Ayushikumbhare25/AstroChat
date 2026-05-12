// Services/HandoverService.cs

using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using AstroChat.API.Hubs;
using AstroChat.Application.DTOs.Chat;
using AstroChat.Application.Interfaces;
using AstroChat.Application.Services;
using AstroChat.Domain.Entities;
using AstroChat.Domain.Enums;
using AstroChat.Infrastructure.Data;
namespace AstroChat.API.Services;

public interface IHandoverService
{
    Task<bool> HandleAstrologerDisconnectAsync(Guid astrologerId);
    Task<bool> ManualHandoverAsync(Guid chatId, string reason = "Manual");
    Task<bool> AssignQueuedChatsAsync(Guid astrologerId);
}

public class HandoverService : IHandoverService
{
    private readonly AppDbContext _db;
    private readonly IAISummaryService _aiSummary;
    private readonly IChatService _chatService;
    private readonly IHubContext<ChatHub> _hubContext;
    private readonly ILogger<HandoverService> _logger;
    private readonly IServiceScopeFactory _scopeFactory;

    public HandoverService(
        AppDbContext db,
        IAISummaryService aiSummary,
        IChatService chatService,
        IHubContext<ChatHub> hubContext,
        ILogger<HandoverService> logger,
        IServiceScopeFactory scopeFactory)
    {
        _db = db;
        _aiSummary = aiSummary;
        _chatService = chatService;
        _hubContext = hubContext;
        _logger = logger;
        _scopeFactory = scopeFactory;
    }

    public async Task<bool> HandleAstrologerDisconnectAsync(Guid astrologerId)
    {
        try
        {
            _logger.LogInformation(
                "HandleAstrologerDisconnectAsync started for astrologer {AstrologerId}",
                astrologerId);

            // 1. Mark astrologer offline
            var astrologer = await _db.Astrologers
                .FirstOrDefaultAsync(a => a.Id == astrologerId);

            if (astrologer == null)
            {
                _logger.LogWarning(
                    "No astrologer record found for disconnected astrologer {AstrologerId}",
                    astrologerId);
                return false;
            }

            _logger.LogInformation(
                "Astrologer {AstrologerId} disconnect detected. Status={Status}, SignalRId={ConnId}",
                astrologerId,
                astrologer.Status,
                astrologer.SignalRConnectionId);

            astrologer.Status = AstrologerStatus.Offline;
            astrologer.SignalRConnectionId = null;
            astrologer.LastSeenAt = DateTime.UtcNow;
            // Reset active chat count since they disconnected
            astrologer.ActiveChatCount = 0;

            // 2. Find all active chats for this astrologer
            var activeChats = await _db.Chats
                .Include(c => c.Messages.OrderBy(m => m.CreatedAt))
                .Include(c => c.User)
                .Where(c => c.CurrentAstrologerId == astrologerId
                         && c.Status == ChatStatus.Active)
                .ToListAsync();

            _logger.LogInformation(
                "Astrologer {AstrologerId} has {ActiveChatCount} active chat(s) to hand over: {ChatIds}.",
                astrologerId,
                activeChats.Count,
                activeChats.Select(c => c.Id).ToList());

            await _db.SaveChangesAsync();

            if (!activeChats.Any())
            {
                _logger.LogInformation(
                    "Astrologer {AstrologerId} disconnected with no active chats.", astrologerId);
                return true;
            }

            // 3. Process each active chat
            foreach (var chat in activeChats)
            {
                await ProcessHandoverForChatAsync(chat, astrologer, "Disconnected");
            }

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during handover for astrologer {Id}", astrologerId);
            return false;
        }
    }

    private async Task ProcessHandoverForChatAsync(Chat chat, Astrologer disconnectedAstrologer, string reason)
    {
        var groupName = $"chat:{chat.Id}";

        _logger.LogInformation(
            "HANDOVER_DEBUG: Starting handover for chat {ChatId} from astrologer {FromAstrologerId}. Reason: {Reason}",
            chat.Id,
            disconnectedAstrologer.Id,
            reason);

        // Notify user - astrologer disconnected
        _logger.LogInformation(
            "HANDOVER_DEBUG: Sending AstrologerDisconnected to group {GroupName} for chat {ChatId}",
            groupName,
            chat.Id);

        await _hubContext.Clients.Group(groupName).SendAsync("AstrologerDisconnected", new
        {
            chatId = chat.Id,
            message = $"{disconnectedAstrologer.DisplayName} has gone offline. Finding a new astrologer...",
            timestamp = DateTime.UtcNow
        });

        // Find next available astrologer (exclude disconnected one)
        _logger.LogInformation(
            "HANDOVER_DEBUG: Finding next astrologer for chat {ChatId}, excluding {ExcludeId}",
            chat.Id,
            disconnectedAstrologer.Id);

        var nextAstrologer = await FindBestAvailableAstrologerAsync(
            excludeId: disconnectedAstrologer.Id,
            specialization: disconnectedAstrologer.Specializations.FirstOrDefault());

        if (nextAstrologer == null)
        {
            // No astrologer available - set chat to Queued status and clear current astrologer
            chat.Status = ChatStatus.Queued;
            chat.CurrentAstrologerId = null;
            await _db.SaveChangesAsync();

            // No astrologer available - save system message and notify user
            await SaveSystemMessageAsync(chat.Id,
                "All astrologers are currently busy. You will be connected shortly.",
                "System");

            await _hubContext.Clients.Group(groupName).SendAsync("NoAstrologerAvailable", new
            {
                chatId = chat.Id,
                message = "All astrologers are busy. Please wait..."
            });

            _logger.LogWarning(
                "HANDOVER_DEBUG: No available astrologer found for chat {ChatId} after disconnect of {AstrologerId}. Chat set to Queued.",
                chat.Id,
                disconnectedAstrologer.Id);
            return;
        }

        _logger.LogInformation(
            "HANDOVER_DEBUG: Next astrologer selected for chat {ChatId}: {NextAstrologerId} (status={Status}, connId={ConnId})",
            chat.Id,
            nextAstrologer.Id,
            nextAstrologer.Status,
            nextAstrologer.SignalRConnectionId);

        // Generate AI Summary
        _logger.LogInformation(
            "HANDOVER_DEBUG: Generating AI summary for chat {ChatId}",
            chat.Id);

        var summary = await _aiSummary.GenerateSummaryAsync(chat.Messages.ToList());

        _logger.LogInformation(
            "HANDOVER_DEBUG: AI summary generated for chat {ChatId}: {SummaryPreview}",
            chat.Id,
            summary != null ? summary.Substring(0, Math.Min(100, summary.Length)) : "null");

        // Record handover
        var handover = new ChatHandover
        {
            ChatId = chat.Id,
            FromAstrologerId = disconnectedAstrologer.Id,
            ToAstrologerId = nextAstrologer.Id,
            AISummary = summary,
            Reason = reason,
            HandedOverAt = DateTime.UtcNow
        };
        _db.ChatHandovers.Add(handover);

        // Update chat
        chat.CurrentAstrologerId = nextAstrologer.Id;
        chat.Status = ChatStatus.Active;
        chat.AiSummary = summary;

        // Decrement old astrologer's active chat count
        if (disconnectedAstrologer.ActiveChatCount > 0)
        {
            disconnectedAstrologer.ActiveChatCount--;
        }

        // Update new astrologer status - increment active chat count
        nextAstrologer.ActiveChatCount++;

        // Save system message visible to user in chat
        _logger.LogInformation(
            "HANDOVER_DEBUG: Saving system message for handover completion in chat {ChatId}",
            chat.Id);

        await SaveSystemMessageAsync(chat.Id,
            $"Your astrologer changed. {nextAstrologer.DisplayName} has joined your chat.",
            "Handover",
            nextAstrologer.UserId);

        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "HANDOVER_DEBUG: Database updated - chat {ChatId} CurrentAstrologerId changed from {OldId} to {NewId}",
            chat.Id,
            disconnectedAstrologer.Id,
            nextAstrologer.Id);

        // Add new astrologer's connection to SignalR group
        if (!string.IsNullOrEmpty(nextAstrologer.SignalRConnectionId))
        {
            _logger.LogInformation(
                "HANDOVER_DEBUG: Adding new astrologer {NextAstrologerId} to SignalR group {GroupName} with connId {ConnId}",
                nextAstrologer.Id,
                groupName,
                nextAstrologer.SignalRConnectionId);

            await _hubContext.Groups.AddToGroupAsync(
                nextAstrologer.SignalRConnectionId, groupName);
        }
        else
        {
            _logger.LogWarning(
                "HANDOVER_DEBUG: Next astrologer {NextAstrologerId} has no SignalR connection ID and cannot be joined to group {GroupName}",
                nextAstrologer.Id,
                groupName);
        }

        // Build handover payload
        var handoverPayload = new AstrologerHandoverDto
        {
            ChatId = chat.Id,
            NewAstrologerId = nextAstrologer.Id,
            NewAstrologerName = nextAstrologer.DisplayName,
            // NewAstrologerImage = nextAstrologer.ProfileImage,
            NewAstrologerSpecialization =string.Join(", ", nextAstrologer.Specializations),
            AISummary = summary,
            HandedOverAt = DateTime.UtcNow
        };

        // Notify USER that new astrologer joined
        _logger.LogInformation(
            "HANDOVER_DEBUG: Sending AstrologerHandoverCompleted to group {GroupName} for chat {ChatId}",
            groupName,
            chat.Id);

        await _hubContext.Clients.Group(groupName)
            .SendAsync("AstrologerHandoverCompleted", handoverPayload);

        // Send private summary to NEW ASTROLOGER ONLY
        if (!string.IsNullOrEmpty(nextAstrologer.SignalRConnectionId))
        {
            _logger.LogInformation(
                "HANDOVER_DEBUG: Sending HandoverSummaryReceived to new astrologer {NextAstrologerId} connId {ConnId}",
                nextAstrologer.Id,
                nextAstrologer.SignalRConnectionId);

            await _hubContext.Clients
                .Client(nextAstrologer.SignalRConnectionId)
                .SendAsync("HandoverSummaryReceived", new ActiveChatDto
                {
                    ChatId = chat.Id,
                    UserId = chat.UserId,
                    UserName = chat.User?.Username,
                    CurrentAstrologerId = nextAstrologer.Id,
                    AISummary = summary,
                    RecentMessages = chat.Messages
                        .OrderByDescending(m => m.CreatedAt)
                        .Take(20)
                        .OrderBy(m => m.CreatedAt)
                        .Select(m => new ChatMessageDto
                        {
                            Id = m.Id,
                            ChatId = m.ChatId,
                            SenderId = m.SenderId,
                            SenderRole = m.SenderRole,
                            Content = m.Content,
                            Type = m.MessageType,
                            SentAt = m.CreatedAt
                        }).ToList()
                });

            // Automatically send a greeting message from the new astrologer with the summary
            try
            {
                _logger.LogInformation(
                    "HANDOVER_DEBUG: Sending automatic greeting message from astrologer {AstrologerId} for chat {ChatId}",
                    nextAstrologer.Id,
                    chat.Id);

                var greetingMessage = await _chatService.SendMessageAsync(new SendMessageDto
                {
                    ChatId = chat.Id,
                    SenderId = nextAstrologer.UserId,
                    SenderRole = "Astrologer",
                    Content = $"Hello! I'm {nextAstrologer.DisplayName}, your new astrologer. I've reviewed our previous conversation: {summary}. How can I help you today?",
                    MessageType = "Text"
                });

                _logger.LogInformation(
                    "HANDOVER_DEBUG: Automatic greeting message sent successfully for chat {ChatId}",
                    chat.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "HANDOVER_DEBUG: Failed to send automatic greeting message for chat {ChatId}", chat.Id);
            }
        }

        _logger.LogInformation(
            "HANDOVER_DEBUG: Chat {ChatId} handover completed successfully. OldAstrologerId: {OldId}, NewAstrologerId: {NewId}, OldActiveChatCount: {OldCount}, NewActiveChatCount: {NewCount}",
            chat.Id,
            disconnectedAstrologer.Id,
            nextAstrologer.Id,
            disconnectedAstrologer.ActiveChatCount,
            nextAstrologer.ActiveChatCount);
    }

    private async Task<Astrologer> FindBestAvailableAstrologerAsync(
        Guid excludeId, string? specialization = null)
    {
        var query = _db.Astrologers
            .Where(a => a.Id != excludeId
                     && a.Status == AstrologerStatus.Online
                     && a.SignalRConnectionId != null
                     && a.ActiveChatCount < a.MaxConcurrentChats);

        var candidateCount = await query.CountAsync();
        _logger.LogInformation(
            "Found {CandidateCount} online astrologer(s) with active SignalR connection and available capacity excluding {ExcludeId}.",
            candidateCount,
            excludeId);

        // Prefer same specialization first
        var sameSpec = await query
            .Where(a => specialization != null && a.Specializations.Contains(specialization))
            .OrderBy(a => a.ActiveChatCount)
            .FirstOrDefaultAsync();

        if (sameSpec != null)
        {
            _logger.LogInformation(
                "Chosen astrologer {AstrologerId} by specialization {Specialization}.",
                sameSpec.Id,
                specialization);
            return sameSpec;
        }

        _logger.LogInformation(
            "No astrologer with specialization {Specialization} available, falling back to least loaded.",
            specialization);

        // Fall back to any available astrologer with least load
        return await query
            .OrderBy(a => a.ActiveChatCount)
            .FirstOrDefaultAsync();
    }

    private async Task SaveSystemMessageAsync(
        Guid chatId, string content, string type, Guid? senderId = null)
    {
        var msg = new Message
        {
            ChatId = chatId,
            SenderId = senderId ?? Guid.Empty,
            SenderRole = "System",
            Content = content,
            MessageType = type,
            CreatedAt = DateTime.UtcNow
        };
        _db.Messages.Add(msg);
        await _db.SaveChangesAsync();
    }

    public async Task<bool> ManualHandoverAsync(Guid chatId, string reason = "Manual")
    {
        var chat = await _db.Chats
            .Include(c => c.Messages)
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == chatId);

        if (chat == null) return false;

        var currentAstrologer = await _db.Astrologers
            .FirstOrDefaultAsync(a => a.Id == chat.CurrentAstrologerId);

        if (currentAstrologer != null)
            await ProcessHandoverForChatAsync(chat, currentAstrologer, reason);

        return true;
    }

    public async Task<bool> AssignQueuedChatsAsync(Guid astrologerId)
    {
        using (var scope = _scopeFactory.CreateScope())
        {
            var scopedDb = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var scopedAiSummary = scope.ServiceProvider.GetRequiredService<IAISummaryService>();
            var scopedHubContext = scope.ServiceProvider.GetRequiredService<IHubContext<ChatHub>>();
            var scopedLogger = scope.ServiceProvider.GetRequiredService<ILogger<HandoverService>>();

            return await AssignQueuedChatsWithScopeAsync(
                astrologerId, scopedDb, scopedAiSummary, scopedHubContext, scopedLogger);
        }
    }

    private async Task<bool> AssignQueuedChatsWithScopeAsync(
        Guid astrologerId,
        AppDbContext db,
        IAISummaryService aiSummary,
        IHubContext<ChatHub> hubContext,
        ILogger<HandoverService> logger)
    {
        try
        {
            var astrologer = await db.Astrologers
                .FirstOrDefaultAsync(a => a.Id == astrologerId);

            if (astrologer == null)
            {
                logger.LogWarning("Astrologer {AstrologerId} not found for queued chat assignment", astrologerId);
                return false;
            }

            logger.LogInformation(
                "Checking for queued chats for astrologer {AstrologerId} with status {Status}",
                astrologerId, astrologer.Status);

            // Find queued chats - prefer by specialization
            var queuedChats = await db.Chats
                .Include(c => c.User)
                .Include(c => c.Messages)
                .Where(c => c.Status == ChatStatus.Queued)
                .OrderBy(c => c.CreatedAt)
                .ToListAsync();

            if (!queuedChats.Any())
            {
                logger.LogInformation("No queued chats found for astrologer {AstrologerId}", astrologerId);
                return true;
            }

            logger.LogInformation(
                "Found {QueuedChatCount} queued chat(s) for astrologer {AstrologerId}",
                queuedChats.Count, astrologerId);

            // Assign queued chats to this astrologer (up to their capacity)
            foreach (var chat in queuedChats)
            {
                if (astrologer.ActiveChatCount >= astrologer.MaxConcurrentChats)
                {
                    logger.LogInformation(
                        "Astrologer {AstrologerId} has reached max capacity and cannot accept more queued chats.",
                        astrologerId);
                    break;
                }

                logger.LogInformation(
                    "Assigning queued chat {ChatId} to astrologer {AstrologerId}",
                    chat.Id, astrologerId);

                // Assign chat to this astrologer
                chat.CurrentAstrologerId = astrologerId;
                chat.Status = ChatStatus.Active;

                astrologer.ActiveChatCount++;

                // Generate AI Summary if not already present
                if (string.IsNullOrEmpty(chat.AiSummary))
                {
                    chat.AiSummary = await aiSummary.GenerateSummaryAsync(chat.Messages.ToList());
                }

                await SaveSystemMessageWithScopeAsync(chat.Id,
                    $"{astrologer.DisplayName} is now available and has joined your chat!",
                    "Handover", db, astrologer.UserId);

                await db.SaveChangesAsync();

                // Notify chat room about new astrologer
                var groupName = $"chat:{chat.Id}";
                var handoverPayload = new AstrologerHandoverDto
                {
                    ChatId = chat.Id,
                    NewAstrologerId = astrologer.Id,
                    NewAstrologerName = astrologer.DisplayName,
                    NewAstrologerSpecialization = string.Join(", ", astrologer.Specializations),
                    AISummary = chat.AiSummary,
                    HandedOverAt = DateTime.UtcNow
                };

                await hubContext.Clients.Group(groupName)
                    .SendAsync("AstrologerHandoverCompleted", handoverPayload);

                // Send private summary to astrologer
                if (!string.IsNullOrEmpty(astrologer.SignalRConnectionId))
                {
                    await hubContext.Clients
                        .Client(astrologer.SignalRConnectionId)
                        .SendAsync("HandoverSummaryReceived", new ActiveChatDto
                        {
                            ChatId = chat.Id,
                            UserId = chat.UserId,
                            UserName = chat.User?.Username,
                            CurrentAstrologerId = astrologer.Id,
                            AISummary = chat.AiSummary,
                            RecentMessages = chat.Messages
                                .OrderByDescending(m => m.CreatedAt)
                                .Take(20)
                                .OrderBy(m => m.CreatedAt)
                                .Select(m => new ChatMessageDto
                                {
                                    Id = m.Id,
                                    ChatId = m.ChatId,
                                    SenderId = m.SenderId,
                                    SenderRole = m.SenderRole,
                                    Content = m.Content,
                                    Type = m.MessageType,
                                    SentAt = m.CreatedAt
                                }).ToList()
                        });

                    // Add astrologer to chat group in SignalR
                    await hubContext.Groups.AddToGroupAsync(
                        astrologer.SignalRConnectionId, groupName);
                }
            }

            return true;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error assigning queued chats for astrologer {AstrologerId}", astrologerId);
            return false;
        }
    }

    private async Task SaveSystemMessageWithScopeAsync(Guid chatId, string content, string type, AppDbContext db, Guid? senderId = null)
    {
        var msg = new Message
        {
            ChatId = chatId,
            SenderId = senderId ?? Guid.Empty,
            SenderRole = type == "Handover" ? "Astrologer" : "System",
            Content = content,
            MessageType = type,
            CreatedAt = DateTime.UtcNow
        };
        db.Messages.Add(msg);
        await db.SaveChangesAsync();
    }
}
