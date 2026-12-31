using Leiloes.Api.Auth;
using Microsoft.AspNetCore.Mvc;

namespace Leiloes.Api.Controllers;

[ApiController]
[Route("administracao")]
public class AdministracaoController(AdministradorFirebase administrador) : ControllerBase
{
    [HttpGet("acesso")]
    public async Task<IActionResult> VerificarAcesso(CancellationToken cancellationToken)
    {
        var resultado = await administrador.Verificar(Request.Headers.Authorization.ToString(), cancellationToken);
        return resultado switch
        {
            ResultadoAutorizacao.Permitido => Ok(new { autorizado = true }),
            ResultadoAutorizacao.NaoAutenticado => Unauthorized(new ProblemDetails { Status = 401, Title = "Autenticação necessária." }),
            ResultadoAutorizacao.Proibido => StatusCode(403, new ProblemDetails { Status = 403, Title = "Acesso restrito ao administrador." }),
            _ => StatusCode(503, new ProblemDetails { Status = 503, Title = "Autenticação indisponível." })
        };
    }
}
