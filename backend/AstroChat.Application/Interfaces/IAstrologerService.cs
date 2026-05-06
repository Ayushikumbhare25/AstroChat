using AstroChat.Application.DTOs.Astrologer;
using AstroChat.Application.DTOs.Astrologer;

namespace AstroChat.Application.Interfaces;

public interface IAstrologerService
{
    Task<List<AstrologerDto>> GetAllAstrologersAsync();
    Task<AstrologerDto?> GetByIdAsync(Guid id);
    Task UpdateStatusAsync(Guid astrologerId, string status);
    Task<AstrologerDto?> FindBestAvailableAsync(string countryCode, Guid? excludeId = null);
    Task<bool> UpdateProfileAsync(Guid userId, UpdateAstrologerDto dto);
}