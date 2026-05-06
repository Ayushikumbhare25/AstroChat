public class UpdateAstrologerDto
{
    public string DisplayName { get; set; } = "";
    public List<string> Languages { get; set; } = new();
    public string? Bio { get; set; }
    public List<string> Specializations { get; set; } = new();
}