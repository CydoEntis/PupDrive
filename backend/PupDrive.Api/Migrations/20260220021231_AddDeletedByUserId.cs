using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PupDrive.Migrations
{
    /// <inheritdoc />
    public partial class AddDeletedByUserId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DeletedByUserId",
                table: "DriveFolders",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DeletedByUserId",
                table: "DriveFiles",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DeletedByUserId",
                table: "DriveFolders");

            migrationBuilder.DropColumn(
                name: "DeletedByUserId",
                table: "DriveFiles");
        }
    }
}
