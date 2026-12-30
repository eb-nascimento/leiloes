using Leiloes.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddDbContext<LeiloesDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("Leiloes")
        ?? throw new InvalidOperationException("Configure a conexão ConnectionStrings__Leiloes.");
    options.UseNpgsql(connectionString);
});

var app = builder.Build();

app.MapControllers();

app.Run();
