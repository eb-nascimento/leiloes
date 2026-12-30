namespace Leiloes.Api.Domain;

public class Lance
{
    public long Id { get; set; }
    public long LoteId { get; set; }
    public Lote Lote { get; set; } = null!;
    public long ArrematanteId { get; set; }
    public Arrematante Arrematante { get; set; } = null!;
    public decimal Valor { get; set; }
    public DateTime DataUtc { get; set; }
}
