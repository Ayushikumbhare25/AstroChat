using AstroChat.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;               //ASP.NET Core API banane ke liye important classes deta hai
using AstroChat.Application.DTOs.Astrologer;   //Ye sirf data bhejne/receive karne ke liye use hota hai.
using AstroChat.API.Hubs;                       //Real-time communication.
using Microsoft.AspNetCore.SignalR;

namespace AstroChat.API.Controllers;

[ApiController]
[Route("api/[controller]")]               //it only take core class name
public class AstrologerController : ControllerBase
{
    private readonly IAstrologerService _service;
    private readonly IHubContext<ChatHub> _hubContext;

    public AstrologerController(IAstrologerService service, IHubContext<ChatHub> hubContext)
    {
        _service = service;
        _hubContext = hubContext;
    }

    // GET /api/astrologer — list all (public, so users can see)
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var list = await _service.GetAllAstrologersAsync();
        return Ok(list);
    }

    // GET /api/astrologer/{id}
    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id)
    {
        var astrologer = await _service.GetByIdAsync(id);
        if (astrologer is null) return NotFound();
        return Ok(astrologer);
    }

    // GET /api/astrologer/available?countryCode=IN
  [HttpPut("status")]
[Authorize(Roles = "Astrologer")]
public async Task<IActionResult> UpdateStatus([FromBody] UpdateStatusDto dto)
{
    var astrologerIdStr = User.FindFirst("AstrologerId")?.Value;

    if (!Guid.TryParse(astrologerIdStr, out var astrologerId))
        return Forbid();

    await _service.UpdateStatusAsync(astrologerId, dto.Status);

    // 🔥 BROADCAST STATUS CHANGE TO ALL CONNECTED CLIENTS VIA SIGNALR
    await _hubContext.Clients.All.SendAsync("AstrologerStatusChanged", new
    {
        AstrologerId = astrologerId,
        Status = dto.Status
    });

    return Ok(new { message = "Status updated" });
}
[HttpPut("profile")]
[Authorize(Roles = "Astrologer")]
public async Task<IActionResult> UpdateProfile([FromBody] UpdateAstrologerDto dto)
{
    var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

    var result = await _service.UpdateProfileAsync(userId, dto);

    if (!result)
        return NotFound();

    return Ok(new { message = "Profile updated successfully" });
}
}
