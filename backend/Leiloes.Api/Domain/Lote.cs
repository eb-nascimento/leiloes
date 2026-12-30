namespace Leiloes.Api.Domain;

public class Lote
{
    public long Id { get; set; }
    public string Tipo { get; set; } = string.Empty;
    public string Titulo { get; set; } = string.Empty;
    public string Descricao { get; set; } = string.Empty;
    public string ImagemUrl { get; set; } = string.Empty;
    public decimal ValorInicial { get; set; }
    public decimal IncrementoMinimo { get; set; }
    public DateTime AberturaUtc { get; set; }
    public DateTime EncerramentoUtc { get; set; }
    public List<Lance> Lances { get; set; } = [];
}
