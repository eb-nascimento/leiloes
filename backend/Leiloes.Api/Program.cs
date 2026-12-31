using Leiloes.Api.Data;
using Leiloes.Api.Lotes;
using Leiloes.Api.Auth;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

if (!builder.Environment.IsDevelopment() && !string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("FIREBASE_AUTH_EMULATOR_HOST")))
    throw new InvalidOperationException("O emulador Firebase só pode ser usado em Development.");

builder.Services.AddControllers();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<LoteService>();
builder.Services.AddSingleton<IdentidadeFirebase>();
builder.Services.AddSingleton<AdministradorFirebase>();
builder.Services.AddDbContext<LeiloesDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("Leiloes")
        ?? throw new InvalidOperationException("Configure a conexão ConnectionStrings__Leiloes.");
    options.UseNpgsql(connectionString);
});

var app = builder.Build();

app.MapControllers();

app.Run();
