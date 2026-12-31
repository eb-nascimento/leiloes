namespace Leiloes.Api.Lotes;

public record LoteRequest(
    string? Tipo,
    string? Titulo,
    string? Descricao,
    string? ImagemUrl,
    decimal ValorInicial,
    decimal IncrementoMinimo,
    bool IniciarAgora,
    DateTimeOffset? Abertura,
    DateTimeOffset? Encerramento);
