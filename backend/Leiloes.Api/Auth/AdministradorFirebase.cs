using FirebaseAdmin;
using FirebaseAdmin.Auth;
using Google.Apis.Auth.OAuth2;

namespace Leiloes.Api.Auth;

public enum ResultadoAutorizacao { Permitido, NaoAutenticado, Proibido, Indisponivel }

public class AdministradorFirebase(IConfiguration configuration, ILogger<AdministradorFirebase> logger)
{
    private static readonly object AppLock = new();

    public async Task<ResultadoAutorizacao> Verificar(string? authorization, CancellationToken cancellationToken)
    {
        var projectId = configuration["Firebase:ProjectId"];
        var adminEmail = configuration["Firebase:AdminEmail"];
        if (string.IsNullOrWhiteSpace(projectId) || string.IsNullOrWhiteSpace(adminEmail))
            return ResultadoAutorizacao.Indisponivel;

        if (string.IsNullOrWhiteSpace(authorization) || !authorization.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            return ResultadoAutorizacao.NaoAutenticado;
        var token = authorization[7..].Trim();
        if (string.IsNullOrEmpty(token)) return ResultadoAutorizacao.NaoAutenticado;

        try
        {
            FirebaseApp app;
            lock (AppLock)
            {
                app = FirebaseApp.DefaultInstance ?? FirebaseApp.Create(new AppOptions
                {
                    ProjectId = projectId,
                    // A verificação de ID tokens usa certificados públicos; não utiliza acesso privilegiado.
                    Credential = GoogleCredential.FromAccessToken("token-nao-utilizado")
                });
            }
            var identidade = await FirebaseAuth.GetAuth(app).VerifyIdTokenAsync(token, cancellationToken);
            if (!identidade.Claims.TryGetValue("email", out var email) || email is not string valorEmail ||
                !identidade.Claims.TryGetValue("email_verified", out var verified) || verified is not true ||
                !string.Equals(valorEmail, adminEmail.Trim(), StringComparison.OrdinalIgnoreCase))
                return ResultadoAutorizacao.Proibido;
            return ResultadoAutorizacao.Permitido;
        }
        catch (FirebaseAuthException)
        {
            return ResultadoAutorizacao.NaoAutenticado;
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogWarning("Não foi possível verificar o token Firebase. Tipo: {Tipo}", ex.GetType().Name);
            return ResultadoAutorizacao.Indisponivel;
        }
    }
}
