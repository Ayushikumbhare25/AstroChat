using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AstroChat.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddHandoverSystem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "OriginalAstrologerId",
                table: "Chats",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "LastSeenAt",
                table: "Astrologers",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SignalRConnectionId",
                table: "Astrologers",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "ChatHandovers",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ChatId = table.Column<Guid>(type: "uuid", nullable: false),
                    FromAstrologerId = table.Column<Guid>(type: "uuid", nullable: true),
                    ToAstrologerId = table.Column<Guid>(type: "uuid", nullable: true),
                    AISummary = table.Column<string>(type: "text", nullable: true),
                    Reason = table.Column<string>(type: "text", nullable: true),
                    HandedOverAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChatHandovers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ChatHandovers_Astrologers_FromAstrologerId",
                        column: x => x.FromAstrologerId,
                        principalTable: "Astrologers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ChatHandovers_Astrologers_ToAstrologerId",
                        column: x => x.ToAstrologerId,
                        principalTable: "Astrologers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ChatHandovers_Chats_ChatId",
                        column: x => x.ChatId,
                        principalTable: "Chats",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Chats_OriginalAstrologerId",
                table: "Chats",
                column: "OriginalAstrologerId");

            migrationBuilder.CreateIndex(
                name: "IX_ChatHandovers_ChatId",
                table: "ChatHandovers",
                column: "ChatId");

            migrationBuilder.CreateIndex(
                name: "IX_ChatHandovers_FromAstrologerId",
                table: "ChatHandovers",
                column: "FromAstrologerId");

            migrationBuilder.CreateIndex(
                name: "IX_ChatHandovers_ToAstrologerId",
                table: "ChatHandovers",
                column: "ToAstrologerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Chats_Astrologers_OriginalAstrologerId",
                table: "Chats",
                column: "OriginalAstrologerId",
                principalTable: "Astrologers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Chats_Astrologers_OriginalAstrologerId",
                table: "Chats");

            migrationBuilder.DropTable(
                name: "ChatHandovers");

            migrationBuilder.DropIndex(
                name: "IX_Chats_OriginalAstrologerId",
                table: "Chats");

            migrationBuilder.DropColumn(
                name: "OriginalAstrologerId",
                table: "Chats");

            migrationBuilder.DropColumn(
                name: "LastSeenAt",
                table: "Astrologers");

            migrationBuilder.DropColumn(
                name: "SignalRConnectionId",
                table: "Astrologers");
        }
    }
}
