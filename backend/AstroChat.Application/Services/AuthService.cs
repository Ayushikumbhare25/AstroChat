using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using AstroChat.Application.DTOs.Auth;
using AstroChat.Application.Interfaces;
using AstroChat.Domain.Entities;
using AstroChat.Domain.Enums;
using AstroChat.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace AstroChat.Application.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthService(AppDbContext db, IConfiguration config)
    {
        _db     = db;
        _config = config;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        // Check if email already exists
        if (await _db.Users.AnyAsync(u => u.Email == dto.Email.ToLower()))
            throw new InvalidOperationException("Email already registered.");

        if (await _db.Users.AnyAsync(u => u.Username == dto.Username))
            throw new InvalidOperationException("Username already taken.");

        // Validate role
        if (!Enum.TryParse<UserRole>(dto.Role, true, out var role))
            role = UserRole.User;

        var user = new User
        {
            Id          = Guid.NewGuid(),
            Username    = dto.Username,
            Email       = dto.Email.ToLower(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            CountryCode = dto.CountryCode,
            CountryName = dto.CountryName,
            Role        = role,
            BirthDate   = dto.BirthDate,
            ZodiacSign  = dto.ZodiacSign,
            CreatedAt   = DateTime.UtcNow,
            UpdatedAt   = DateTime.UtcNow
        };

        _db.Users.Add(user);

        // If registering as Astrologer, create profile
        Astrologer? astrologer = null;
        if (role == UserRole.Astrologer)
        {
            astrologer = new Astrologer
            {
                Id              = Guid.NewGuid(),
                UserId          = user.Id,
                DisplayName     = dto.DisplayName ?? dto.Username,
                Bio             = dto.Bio,
                Specializations = dto.Specializations ?? new List<string>(),
                Languages       = dto.Languages ?? new List<string> { "English" },
                Status          = AstrologerStatus.Offline,
                CreatedAt       = DateTime.UtcNow
            };
            _db.Astrologers.Add(astrologer);
        }

        await _db.SaveChangesAsync();

        return BuildAuthResponse(user, astrologer?.Id);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await _db.Users
            .Include(u => u.AstrologerProfile)
            .FirstOrDefaultAsync(u => u.Email == dto.Email.ToLower())
            ?? throw new UnauthorizedAccessException("Invalid email or password.");

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");

        if (!user.IsActive)
            throw new UnauthorizedAccessException("Account is deactivated.");

        return BuildAuthResponse(user, user.AstrologerProfile?.Id);
    }

    // -------------------------------------------------------
    // JWT Token Builder
    // -------------------------------------------------------
    private AuthResponseDto BuildAuthResponse(User user, Guid? astrologerId)
    {
        var jwtSection = _config.GetSection("JwtSettings");
        var secretKey  = jwtSection["SecretKey"]
            ?? throw new InvalidOperationException("JWT SecretKey not configured.");

        var key    = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var creds  = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiry = DateTime.UtcNow.AddHours(8);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email,          user.Email),
            new(ClaimTypes.Name,           user.Username),
            new(ClaimTypes.Role,           user.Role.ToString()),
            new("CountryCode",             user.CountryCode),
        };

        if (astrologerId.HasValue)
            claims.Add(new("AstrologerId", astrologerId.Value.ToString()));

        var token = new JwtSecurityToken(
            issuer:             jwtSection["Issuer"],
            audience:           jwtSection["Audience"],
            claims:             claims,
            expires:            expiry,
            signingCredentials: creds
        );

        return new AuthResponseDto
        {
            AccessToken = new JwtSecurityTokenHandler().WriteToken(token),
            ExpiresAt   = expiry,
            User = new UserProfileDto
            {
                Id          = user.Id,
                Username    = user.Username,
                Email       = user.Email,
                CountryCode = user.CountryCode,
                CountryName = user.CountryName,
                Role        = user.Role.ToString(),
                AstrologerId = astrologerId
            }
        };
    }
}