namespace AstroChat.Application.DTOs.Auth;

public class RegisterDto
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string CountryCode { get; set; } = string.Empty;
    public string CountryName { get; set; } = string.Empty;
    public string Role { get; set; } = "User";          // "User" or "Astrologer"
    public string? BirthDate { get; set; }
    public string? ZodiacSign { get; set; }
    // Astrologer-specific (optional, only if Role == "Astrologer")
    public string? DisplayName { get; set; }
    public string? Bio { get; set; }
    public List<string>? Specializations { get; set; }
    public List<string>? Languages { get; set; }
}