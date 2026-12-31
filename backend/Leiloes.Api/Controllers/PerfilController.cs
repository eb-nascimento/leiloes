using Leiloes.Api.Auth;
using Leiloes.Api.Data;
using Leiloes.Api.Domain;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Leiloes.Api.Controllers;

public record CadastroPerfil(string? Nome, string? Cpf);

[ApiController]
[Route("perfil")]
public class PerfilController(IdentidadeFirebase autenticacao, LeiloesDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Consultar(CancellationToken cancellationToken)
    {
        var (identidade, erro) = await Autenticar(cancellationToken);
        if (erro is not null) return erro;
        var perfil = await db.Arrematantes.AsNoTracking().SingleOrDefaultAsync(x => x.FirebaseUid == identidade!.Uid, cancellationToken);
        return perfil is null || string.IsNullOrWhiteSpace(perfil.Nome) || !CpfValido(perfil.Cpf)
            ? Ok(new { completo = false })
            : Ok(new { completo = true, perfil.Nome, perfil.Email, perfil.Cpf });
    }

    [HttpPost]
    public async Task<IActionResult> Cadastrar([FromBody] CadastroPerfil pedido, CancellationToken cancellationToken)
    {
        var (identidade, erro) = await Autenticar(cancellationToken);
        if (erro is not null) return erro;
        var nome = pedido.Nome?.Trim();
        var cpf = pedido.Cpf?.Replace(".", "").Replace("-", "").Trim();
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(nome) || nome.Length > 200) errors["nome"] = ["Informe um nome de até 200 caracteres."];
        if (!CpfValido(cpf)) errors["cpf"] = ["Informe um CPF válido."];
        if (errors.Count > 0) return BadRequest(new ValidationProblemDetails(errors) { Status = 400, Title = "Dados do cadastro inválidos." });

        var existente = await db.Arrematantes.SingleOrDefaultAsync(x => x.FirebaseUid == identidade!.Uid, cancellationToken);
        if (existente is not null && !string.IsNullOrWhiteSpace(existente.Nome) && CpfValido(existente.Cpf))
            return Conflict(new ProblemDetails { Status = 409, Title = "Esta conta já possui cadastro completo." });
        if (existente is null)
            db.Arrematantes.Add(new Arrematante { Nome = nome!, Cpf = cpf!, Email = identidade!.Email, FirebaseUid = identidade.Uid });
        else
        {
            existente.Nome = nome!;
            existente.Cpf = cpf!;
            existente.Email = identidade!.Email;
        }
        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return Conflict(new ProblemDetails { Status = 409, Title = "Cadastro não realizado.", Detail = "O CPF ou a conta já possui cadastro." });
        }
        return StatusCode(201, new { completo = true, Nome = nome, Email = identidade.Email, Cpf = cpf });
    }

    private async Task<(IdentidadeAutenticada?, IActionResult?)> Autenticar(CancellationToken cancellationToken)
    {
        var resultado = await autenticacao.Verificar(Request.Headers.Authorization.ToString(), cancellationToken);
        if (resultado.Resultado == ResultadoAutorizacao.Indisponivel)
            return (null, StatusCode(503, new ProblemDetails { Status = 503, Title = "Autenticação indisponível." }));
        if (resultado.Identidade is null || !resultado.Identidade.EmailVerificado)
            return (null, Unauthorized(new ProblemDetails { Status = 401, Title = "Autenticação com e-mail verificado necessária." }));
        return (resultado.Identidade, null);
    }

    private static bool CpfValido(string? cpf)
    {
        if (cpf is null || cpf.Length != 11 || cpf.Any(c => c < '0' || c > '9') || cpf.All(c => c == cpf[0])) return false;
        for (var digito = 9; digito < 11; digito++)
        {
            var soma = 0;
            for (var i = 0; i < digito; i++) soma += (cpf[i] - '0') * (digito + 1 - i);
            if ((soma * 10 % 11) % 10 != cpf[digito] - '0') return false;
        }
        return true;
    }
}
