using Leiloes.Api.Lotes;
using Leiloes.Api.Auth;
using Microsoft.AspNetCore.Mvc;

namespace Leiloes.Api.Controllers;

[ApiController]
[Route("lotes")]
public class LotesController(LoteService lotes, AdministradorFirebase administrador) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] string? tipo, [FromQuery] string? situacao, CancellationToken cancellationToken)
    {
        if (tipo is not null and not ("veiculo" or "imovel")) return BadRequest(new ProblemDetails { Title = "Tipo inválido.", Status = 400 });
        if (situacao is not null and not ("em_breve" or "aberto" or "encerrado")) return BadRequest(new ProblemDetails { Title = "Situação inválida.", Status = 400 });
        return Ok(await lotes.Listar(tipo, situacao, cancellationToken));
    }

    [HttpPost]
    public async Task<IActionResult> Criar([FromBody] LoteRequest request, CancellationToken cancellationToken)
    {
        var resultado = await administrador.Verificar(Request.Headers.Authorization.ToString(), cancellationToken);
        if (resultado == ResultadoAutorizacao.NaoAutenticado) return Unauthorized(new ProblemDetails { Status = 401, Title = "Autenticação necessária." });
        if (resultado == ResultadoAutorizacao.Proibido) return StatusCode(403, new ProblemDetails { Status = 403, Title = "Acesso restrito ao administrador." });
        if (resultado == ResultadoAutorizacao.Indisponivel) return StatusCode(503, new ProblemDetails { Status = 503, Title = "Autenticação indisponível." });

        try
        {
            var lote = await lotes.Criar(request, cancellationToken);
            return StatusCode(201, new { lote.Id, lote.Tipo, lote.Titulo, lote.AberturaUtc, lote.EncerramentoUtc });
        }
        catch (LoteValidationException ex)
        {
            return BadRequest(new ValidationProblemDetails(ex.Errors) { Status = 400, Title = "Dados do lote inválidos." });
        }
    }
}
