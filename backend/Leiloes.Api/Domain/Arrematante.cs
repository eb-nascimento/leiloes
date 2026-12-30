namespace Leiloes.Api.Domain;

public class Arrematante
{
    public long Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Cpf { get; set; } = string.Empty;
    public string? FirebaseUid { get; set; }
    public List<Lance> Lances { get; set; } = [];
}
