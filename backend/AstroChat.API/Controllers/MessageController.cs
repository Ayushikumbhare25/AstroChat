using AstroChat.Application.DTOs.Chat;
using AstroChat.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AstroChat.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MessageController : ControllerBase
{
    private readonly IChatService _chatService;

    public MessageController(IChatService chatService)
    {
        _chatService = chatService;
    }

    // ✅ SEND MESSAGE
    // POST /api/message/send
    [HttpPost("send")]
    public async Task<IActionResult> SendMessage([FromBody] SendMessageDto dto)
    {
        var message = await _chatService.SendMessageAsync(dto);
        return Ok(message);
    }
}