using FirebaseAdmin;
using FirebaseAdmin.Auth;
using Google.Apis.Auth.OAuth2;

namespace Leiloes.Api.Auth;

public record IdentidadeAutenticada(string Uid, string Email, bool EmailVerificado);
public record ResultadoIdentidade(ResultadoAutorizacao Resultado, IdentidadeAutenticada? Identidade = null);

public class IdentidadeFirebase(IConfiguration configuration, ILogger<IdentidadeFirebase> logger)
{
    private static readonly object AppLock = new();

    public async Task<ResultadoIdentidade> Verificar(string? authorization, CancellationToken cancellationToken)
    {
        var projectId = configuration["Firebase:ProjectId"];
        if (string.IsNullOrWhiteSpace(projectId)) return new(ResultadoAutorizacao.Indisponivel);
        if (string.IsNullOrWhiteSpace(authorization) || !authorization.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            return new(ResultadoAutorizacao.NaoAutenticado);
        var token = authorization[7..].Trim();
        if (token.Length == 0) return new(ResultadoAutorizacao.NaoAutenticado);

        try
        {
            FirebaseApp app;
            lock (AppLock)
            {
                app = FirebaseApp.DefaultInstance ?? FirebaseApp.Create(new AppOptions
                {
                    ProjectId = projectId,
                    Credential = GoogleCredential.FromAccessToken("token-nao-utilizado")
                });
            }
            var identidade = await FirebaseAuth.GetAuth(app).VerifyIdTokenAsync(token, cancellationToken);
            if (!identidade.Claims.TryGetValue("email", out var email) || email is not string valorEmail ||
                string.IsNullOrWhiteSpace(valorEmail) || valorEmail.Length > 320)
                return new(ResultadoAutorizacao.NaoAutenticado);
            var verificado = identidade.Claims.TryGetValue("email_verified", out var verified) && verified is true;
            return new(ResultadoAutorizacao.Permitido, new(identidade.Uid, valorEmail, verificado));
        }
        catch (FirebaseAuthException)
        {
            return new(ResultadoAutorizacao.NaoAutenticado);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogWarning("Não foi possível verificar o token Firebase. Tipo: {Tipo}", ex.GetType().Name);
            return new(ResultadoAutorizacao.Indisponivel);
        }
    }
}
