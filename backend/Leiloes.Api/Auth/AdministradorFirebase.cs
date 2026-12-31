namespace Leiloes.Api.Auth;

public enum ResultadoAutorizacao { Permitido, NaoAutenticado, Proibido, Indisponivel }

public class AdministradorFirebase(IConfiguration configuration, IdentidadeFirebase autenticacao)
{
    public async Task<ResultadoAutorizacao> Verificar(string? authorization, CancellationToken cancellationToken)
    {
        var adminEmail = configuration["Firebase:AdminEmail"];
        if (string.IsNullOrWhiteSpace(adminEmail)) return ResultadoAutorizacao.Indisponivel;
        var resultado = await autenticacao.Verificar(authorization, cancellationToken);
        if (resultado.Resultado != ResultadoAutorizacao.Permitido) return resultado.Resultado;
        var identidade = resultado.Identidade!;
        return identidade.EmailVerificado && string.Equals(identidade.Email, adminEmail.Trim(), StringComparison.OrdinalIgnoreCase)
            ? ResultadoAutorizacao.Permitido : ResultadoAutorizacao.Proibido;
    }
}
