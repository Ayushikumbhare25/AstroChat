using AstroChat.Application.DTOs.Astrologer;
using AstroChat.Application.Interfaces;
using AstroChat.Domain.Enums;
using AstroChat.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AstroChat.Application.Services;

public class AstrologerService : IAstrologerService
{
    private readonly AppDbContext _db;

    public AstrologerService(AppDbContext db)
    {
        _db = db;
    }

    // ✅ GET ALL
    public async Task<List<AstrologerDto>> GetAllAstrologersAsync()
    {
        var astrologers = await _db.Astrologers
            .Include(a => a.User)
            .AsNoTracking()
            .ToListAsync();

        return astrologers.Select(MapToDto).ToList();
    }

    // ✅ GET BY ID
    public async Task<AstrologerDto?> GetByIdAsync(Guid id)
    {
        var astrologer = await _db.Astrologers
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.Id == id);

        return astrologer is null ? null : MapToDto(astrologer);
    }

    // ✅ UPDATE STATUS
    public async Task UpdateStatusAsync(Guid astrologerId, string status)
    {
        var astrologer = await _db.Astrologers.FindAsync(astrologerId)
            ?? throw new KeyNotFoundException("Astrologer not found.");

        if (!Enum.TryParse<AstrologerStatus>(status, true, out var parsedStatus))
            throw new ArgumentException($"Invalid status: {status}");

        astrologer.Status = parsedStatus;
        astrologer.StatusUpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
    }

    // ✅ FIND BEST AVAILABLE
    public async Task<AstrologerDto?> FindBestAvailableAsync(
        string countryCode, Guid? excludeId = null)
    {
        var candidates = await _db.Astrologers
            .Include(a => a.User)
            .Where(a =>
                a.Status == AstrologerStatus.Online &&
                a.ActiveChatCount < a.MaxConcurrentChats &&
                (excludeId == null || a.Id != excludeId))
            .ToListAsync();

        if (!candidates.Any()) return null;

        var best = candidates
            .Select(a => new
            {
                Astrologer = a,
                Score =
                    (a.SupportedCountries.Contains(countryCode) ? 30 : 0) +
                    (20 - (a.ActiveChatCount * 5)) +
                    (int)(a.Rating * 2)
            })
            .OrderByDescending(x => x.Score)
            .First();

        return MapToDto(best.Astrologer);
    }

    // ✅ UPDATE PROFILE (IMPORTANT)
    public async Task<bool> UpdateProfileAsync(Guid userId, UpdateAstrologerDto dto)
    {
        var astrologer = await _db.Astrologers
            .FirstOrDefaultAsync(a => a.UserId == userId);

        if (astrologer == null) return false;

        astrologer.DisplayName = dto.DisplayName;
        astrologer.Languages = dto.Languages;
        astrologer.Bio = dto.Bio;
        astrologer.Specializations = dto.Specializations;

        await _db.SaveChangesAsync();
        return true;
    }

    // ✅ MAPPING FUNCTION
    private static AstrologerDto MapToDto(Domain.Entities.Astrologer a)
    {
        return new AstrologerDto
        {
            Id = a.Id,
            UserId = a.UserId,
            DisplayName = a.DisplayName,
            Bio = a.Bio,
            Specializations = a.Specializations,
            Languages = a.Languages,
            Rating = a.Rating,
            Status = a.Status.ToString(),
            ActiveChatCount = a.ActiveChatCount,
            MaxConcurrentChats = a.MaxConcurrentChats
        };
    }
}