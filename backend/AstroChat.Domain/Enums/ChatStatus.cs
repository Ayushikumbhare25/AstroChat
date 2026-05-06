namespace AstroChat.Domain.Enums;

public enum ChatStatus
{
    Pending,    // Waiting for astrologer
    Active,     // Currently chatting
    Queued,     // All astrologers busy - in queue
    Transferred,// Handed over to another astrologer
    Closed      // Chat ended
}