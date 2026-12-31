using Leiloes.Api.Data;
using Leiloes.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace Leiloes.Api.Lotes;

public class LoteService(LeiloesDbContext db, TimeProvider clock)
{
    public async Task<object[]> Listar(string? tipo, string? situacao, CancellationToken cancellationToken)
    {
        var agora = clock.GetUtcNow().UtcDateTime;
        var query = db.Lotes.AsNoTracking().AsQueryable();
        if (tipo is not null) query = query.Where(l => l.Tipo == tipo);
        if (situacao == "em_breve") query = query.Where(l => agora < l.AberturaUtc);
        if (situacao == "aberto") query = query.Where(l => l.AberturaUtc <= agora && agora < l.EncerramentoUtc);
        if (situacao == "encerrado") query = query.Where(l => l.EncerramentoUtc <= agora);

        var lotes = await query.OrderBy(l => l.EncerramentoUtc).Select(l => new
        {
            l.Id, l.Tipo, l.Titulo, l.Descricao, l.ImagemUrl, l.ValorInicial,
            l.IncrementoMinimo, l.AberturaUtc, l.EncerramentoUtc,
            MaiorLance = l.Lances.Select(x => (decimal?)x.Valor).Max(),
            QuantidadeLances = l.Lances.Count
        }).ToListAsync(cancellationToken);
        return lotes.Select(l => (object)new
        {
            l.Id, l.Tipo, l.Titulo, l.Descricao, l.ImagemUrl, l.ValorInicial,
            l.IncrementoMinimo, l.AberturaUtc, l.EncerramentoUtc, l.MaiorLance,
            l.QuantidadeLances,
            Situacao = agora < l.AberturaUtc ? "em_breve" : agora < l.EncerramentoUtc ? "aberto" : "encerrado"
        }).ToArray();
    }

    public async Task<Lote> Criar(LoteRequest request, CancellationToken cancellationToken)
    {
        var agora = clock.GetUtcNow();
        var erros = new Dictionary<string, string[]>();
        if (request.Tipo is not ("veiculo" or "imovel")) erros["tipo"] = ["Informe veiculo ou imovel."];
        if (string.IsNullOrWhiteSpace(request.Titulo) || request.Titulo.Trim().Length > 200) erros["titulo"] = ["Informe um título de até 200 caracteres."];
        if (string.IsNullOrWhiteSpace(request.Descricao)) erros["descricao"] = ["Informe a descrição."];
        if (!Uri.TryCreate(request.ImagemUrl, UriKind.Absolute, out var url) || (url.Scheme != "http" && url.Scheme != "https")) erros["imagemUrl"] = ["Informe uma URL HTTP ou HTTPS válida."];
        if (!ValorValido(request.ValorInicial)) erros["valorInicial"] = ["Informe um valor positivo com até duas casas decimais."];
        if (!ValorValido(request.IncrementoMinimo)) erros["incrementoMinimo"] = ["Informe um valor positivo com até duas casas decimais."];
        var abertura = request.IniciarAgora ? agora : request.Abertura;
        if (!request.IniciarAgora && (!abertura.HasValue || abertura.Value < agora)) erros["abertura"] = ["Informe uma abertura futura ou escolha iniciar agora."];
        if (!request.Encerramento.HasValue || (abertura.HasValue && request.Encerramento.Value <= abertura.Value)) erros["encerramento"] = ["O encerramento deve ser posterior à abertura."];
        if (erros.Count > 0) throw new LoteValidationException(erros);

        var lote = new Lote
        {
            Tipo = request.Tipo!, Titulo = request.Titulo!.Trim(), Descricao = request.Descricao!.Trim(),
            ImagemUrl = request.ImagemUrl!.Trim(), ValorInicial = request.ValorInicial,
            IncrementoMinimo = request.IncrementoMinimo, AberturaUtc = abertura!.Value.UtcDateTime,
            EncerramentoUtc = request.Encerramento!.Value.UtcDateTime
        };
        db.Lotes.Add(lote);
        await db.SaveChangesAsync(cancellationToken);
        return lote;
    }

    private static bool ValorValido(decimal valor) => valor > 0 && valor <= 9999999999999999.99m && decimal.Round(valor, 2) == valor;
}

public class LoteValidationException(Dictionary<string, string[]> errors) : Exception("Dados do lote inválidos.")
{
    public Dictionary<string, string[]> Errors { get; } = errors;
}
