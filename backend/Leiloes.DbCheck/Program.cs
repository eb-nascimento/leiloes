using Leiloes.Api.Data;
using Microsoft.EntityFrameworkCore;

var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Leiloes");
if (string.IsNullOrWhiteSpace(connectionString))
{
    Console.Error.WriteLine("Configure a variável ConnectionStrings__Leiloes.");
    return 1;
}

var options = new DbContextOptionsBuilder<LeiloesDbContext>()
    .UseNpgsql(connectionString)
    .Options;

await using var db = new LeiloesDbContext(options);
if (!await db.Database.CanConnectAsync())
{
    Console.Error.WriteLine("Não foi possível conectar ao PostgreSQL.");
    return 1;
}

Console.WriteLine("Conexão com PostgreSQL estabelecida.");
return 0;
