// Services/AISummaryService.cs
namespace AstroChat.Application.Services;
using Microsoft.Extensions.Configuration;
using AstroChat.Domain.Entities;
using AstroChat.Domain.Enums;
using System.Net.Http.Json;
public interface IAISummaryService
{
    Task<string> GenerateSummaryAsync(List<Message> messages);
}

public class AISummaryService : IAISummaryService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;

    public AISummaryService(HttpClient http, IConfiguration config)
    {
        _http = http;
        _config = config;
    }

    public async Task<string> GenerateSummaryAsync(List<Message> messages)
    {
        // Build conversation text
        var conversation = string.Join("\n", messages
            .Where(m =>m.MessageType == "Text")
            .TakeLast(30)  // last 30 messages for context
            .Select(m => $"[{m.SenderRole}]: {m.Content}"));

        if (string.IsNullOrWhiteSpace(conversation))
            return "New conversation - no previous messages.";

        // Call OpenAI (or any AI provider)
        var apiKey = _config["OpenAI:ApiKey"];

        // If no API key configured, use rule-based summary
        if (string.IsNullOrEmpty(apiKey))
            return GenerateRuleBasedSummary(messages);

        var requestBody = new
        {
            model = "gpt-3.5-turbo",
            messages = new[]
            {
                new {
                    role = "system",
                    content = "You are an assistant that summarizes astrology chat conversations. " +
                              "Create a brief 2-3 sentence summary of what the user's concern is, " +
                              "what has been discussed, and what still needs attention. " +
                              "Be concise and professional for the incoming astrologer."
                },
                new {
                    role = "user",
                    content = $"Summarize this conversation:\n\n{conversation}"
                }
            },
            max_tokens = 150,
            temperature = 0.5
        };

        _http.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);

        var response = await _http.PostAsJsonAsync(
            "https://api.openai.com/v1/chat/completions", requestBody);

        if (!response.IsSuccessStatusCode)
            return GenerateRuleBasedSummary(messages);

        var result = await response.Content.ReadFromJsonAsync<OpenAIResponse>();
        return result?.Choices?.FirstOrDefault()?.Message?.Content
               ?? GenerateRuleBasedSummary(messages);
    }

    // Fallback: rule-based summary without AI
    private string GenerateRuleBasedSummary(List<Message> messages)
    {
        var count = messages.Count(m => m.MessageType == "Text");
        var firstUserMsg = messages
            .FirstOrDefault(m => m.SenderRole == "User" && m.MessageType == "Text");
        var lastUserMsg = messages
            .LastOrDefault(m => m.SenderRole == "User" && m.MessageType == "Text");

        if (firstUserMsg == null)
            return "Chat just started. No messages exchanged yet.";

        return $"User has exchanged {count} messages. " +
               $"Initial concern: \"{firstUserMsg.Content?.Truncate(80)}\". " +
               $"Latest message: \"{lastUserMsg?.Content?.Truncate(80)}\".";
    }
}

// Helper extension
public static class StringExtensions
{
    public static string Truncate(this string value, int maxLength)
        => value?.Length > maxLength
            ? value.Substring(0, maxLength) + "..."
            : value;
}

// OpenAI Response Models
public class OpenAIResponse
{
    public List<OpenAIChoice> Choices { get; set; }
}
public class OpenAIChoice
{
    public OpenAIMessage Message { get; set; }
}
public class OpenAIMessage
{
    public string Content { get; set; }
}
