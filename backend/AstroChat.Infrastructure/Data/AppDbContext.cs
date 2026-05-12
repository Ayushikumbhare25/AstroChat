using AstroChat.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AstroChat.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Astrologer> Astrologers => Set<Astrologer>();
    public DbSet<Chat> Chats => Set<Chat>();
    public DbSet<Message> Messages => Set<Message>();
    public DbSet<ChatHandover> ChatHandovers { get; set; }
    public DbSet<ChatAssignment> ChatAssignments => Set<ChatAssignment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Users
        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(u => u.Id);
            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.Username).IsUnique();
            e.Property(u => u.Role).HasConversion<string>();
        });

        // Astrologers
        modelBuilder.Entity<Astrologer>(e =>
        {
            e.HasKey(a => a.Id);
            e.Property(a => a.Status).HasConversion<string>();
            e.Property(a => a.Specializations)
                .HasColumnType("text[]");
            e.Property(a => a.Languages)
                .HasColumnType("text[]");
            e.Property(a => a.SupportedCountries)
                .HasColumnType("text[]");

            e.HasOne(a => a.User)
                .WithOne(u => u.AstrologerProfile)
                .HasForeignKey<Astrologer>(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Chats
        modelBuilder.Entity<Chat>(e =>
        {
            e.HasKey(c => c.Id);
            e.Property(c => c.Status).HasConversion<string>();

            e.HasOne(c => c.User)
                .WithMany(u => u.Chats)
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(c => c.CurrentAstrologer)
                .WithMany(a => a.AssignedChats)
                .HasForeignKey(c => c.CurrentAstrologerId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Messages
        modelBuilder.Entity<Message>(e =>
        {
            e.HasKey(m => m.Id);
            e.HasIndex(m => m.ChatId);
            e.HasIndex(m => m.CreatedAt);

            e.HasOne(m => m.Chat)
                .WithMany(c => c.Messages)
                .HasForeignKey(m => m.ChatId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(m => m.Sender)
                .WithMany(u => u.Messages)
                .HasForeignKey(m => m.SenderId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ChatAssignments
        modelBuilder.Entity<ChatAssignment>(e =>
        {
            e.HasKey(ca => ca.Id);

            e.HasOne(ca => ca.Chat)
                .WithMany(c => c.Assignments)
                .HasForeignKey(ca => ca.ChatId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(ca => ca.Astrologer)
                .WithMany(a => a.ChatAssignments)
                .HasForeignKey(ca => ca.AstrologerId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}