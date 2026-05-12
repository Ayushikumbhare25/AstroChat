using System.Security.Claims;
using AstroChat.API.Services;
using AstroChat.Application.DTOs.Chat;
using AstroChat.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AstroChat.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly IChatService _chatService;
    private readonly IHandoverService _handoverService;

    public ChatController(IChatService chatService, IHandoverService handoverService)
    {
        _chatService = chatService;
        _handoverService = handoverService;
    }

    // POST /api/chat — start a new chat
    [HttpPost]
    public async Task<IActionResult> CreateChat([FromBody] CreateChatDto dto)
    {
        try
        {
            var userId = GetUserId();
            var chat   = await _chatService.CreateChatAsync(userId, dto);
            return Ok(chat);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/chat/{id}
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetChat(Guid id)
    {
        try
        {
            var chat = await _chatService.GetChatAsync(id);
            return Ok(chat);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // GET /api/chat/my-chats — user's chat history
    [HttpGet("my-chats")]
    public async Task<IActionResult> GetMyChats()
    {
        var userId = GetUserId();
        var chats  = await _chatService.GetUserChatsAsync(userId);
        return Ok(chats);
    }

    // GET /api/chat/astrologer/{astrologerId}?status=Active
    [HttpGet("astrologer/{astrologerId:guid}")]
    [Authorize(Roles = "Astrologer,Admin")]
    public async Task<IActionResult> GetAstrologerChats(
        Guid astrologerId, [FromQuery] string? status)
    {
        var chats = await _chatService
            .GetAstrologerChatsAsync(astrologerId, status);
        return Ok(chats);
    }

    // POST /api/chat/{id}/close
    [HttpPost("{id:guid}/close")]
    public async Task<IActionResult> CloseChat(Guid id)
    {
        try
        {
            await _chatService.CloseChatAsync(id);
            return Ok(new { message = "Chat closed successfully." });
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
    // POST /api/chat/send
[HttpPost("send")]
public async Task<IActionResult> SendMessage([FromBody] SendMessageDto dto)
{
    try
    {
        var message = await _chatService.SendMessageAsync(dto);
        return Ok(message);
    }
    catch (KeyNotFoundException)
    {
        return NotFound(new { message = "Chat not found." });
    }
}

    

    // POST /api/chat/{id}/handover
    [HttpPost("{id:guid}/handover")]
    [Authorize(Roles = "Astrologer")]
    public async Task<IActionResult> HandoverChat(
        Guid id, [FromBody] HandoverDto dto)
    {
        try
        {
            var astrologerIdStr = User.FindFirst("AstrologerId")?.Value;
            if (!Guid.TryParse(astrologerIdStr, out var astrologerId))
                return Forbid();

            var success = await _handoverService.ManualHandoverAsync(id, dto.Reason);
            var chat = await _chatService.GetChatAsync(id);

            return Ok(new
            {
                success,
                summary = chat?.AiSummary
            });
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    private Guid GetUserId()
        => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
}

public class HandoverDto
{
    public string Reason { get; set; } = "Busy";
}
 
