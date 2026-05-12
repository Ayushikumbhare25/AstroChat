using AstroChat.Application.Interfaces;
using AstroChat.Domain.Entities;
using AstroChat.Domain.Enums;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using OpenAI;
using OpenAI.Chat;

namespace AstroChat.Application.Services;

public class AIService : IAIService
{
    private readonly IConfiguration _config;
    private readonly ILogger<AIService> _logger;

    public AIService(IConfiguration config, ILogger<AIService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task<string> GenerateSummaryAsync(List<Message> messages, User user)
    {
        try
        {
            var apiKey = _config["OpenAI:ApiKey"];

            // If no API key configured — return a simple text summary
            if (string.IsNullOrEmpty(apiKey))
                return GenerateSimpleSummary(messages, user);

            var conversation = string.Join("\n",
                messages
                    // .Where(m => m.MessageType != "System")
                    .Where(m =>m.MessageType != "System")       //ayushiaman
                    .Select(m => $"[{m.SenderRole}]: {m.Content}"));

            var prompt = $"""
                Summarize this astrology consultation in 3-4 sentences.
                Client: {user.Username} from {user.CountryName} 
                Zodiac Sign: {user.ZodiacSign ?? "Unknown"}

                Conversation:
                {conversation}

                Focus on: main concerns raised, advice given, 
                key topics discussed, and any follow-up needed.
                Keep it concise for the next astrologer.
                """;

            var client     = new OpenAIClient(apiKey);
            var chatClient = client.GetChatClient("gpt-4o-mini");

            var response = await chatClient.CompleteChatAsync(prompt);
            return response.Value.Content[0].Text;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "AI summary generation failed. Using simple summary.");
            return GenerateSimpleSummary(messages, user);
        }
    }

    // Fallback: simple rule-based summary (no API key needed)
    private static string GenerateSimpleSummary(List<Message> messages, User user)
    {
        var userMessages = messages
            .Where(m => m.SenderRole == "User")
            .Select(m => m.Content)
            .Take(3)
            .ToList();

        // var totalMessages = messages.Count(m => m.MessageType != "System");
        var totalMessages = messages.Count(m => m.MessageType !=  "System"); //ayushiaman

        return $"Client {user.Username} from {user.CountryName} had a consultation " +
               $"with {totalMessages} messages exchanged. " +
               $"Topics discussed: {string.Join("; ", userMessages.Take(2))}. " +
               "Please review the full chat history for context.";
    }
}