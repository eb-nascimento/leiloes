using Microsoft.EntityFrameworkCore;
using Leiloes.Api.Domain;

namespace Leiloes.Api.Data;

public class LeiloesDbContext(DbContextOptions<LeiloesDbContext> options) : DbContext(options)
{
    public DbSet<Lote> Lotes => Set<Lote>();
    public DbSet<Arrematante> Arrematantes => Set<Arrematante>();
    public DbSet<Lance> Lances => Set<Lance>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var lotes = modelBuilder.Entity<Lote>();
        lotes.ToTable("lotes", table =>
        {
            table.HasCheckConstraint("ck_lotes_tipo", "\"Tipo\" IN ('veiculo', 'imovel')");
            table.HasCheckConstraint("ck_lotes_valores", "\"ValorInicial\" > 0 AND \"IncrementoMinimo\" > 0");
            table.HasCheckConstraint("ck_lotes_periodo", "\"EncerramentoUtc\" > \"AberturaUtc\"");
        });
        lotes.Property(x => x.Tipo).HasMaxLength(20).IsRequired();
        lotes.Property(x => x.Titulo).HasMaxLength(200).IsRequired();
        lotes.Property(x => x.Descricao).IsRequired();
        lotes.Property(x => x.ImagemUrl).IsRequired();
        lotes.Property(x => x.ValorInicial).HasPrecision(18, 2);
        lotes.Property(x => x.IncrementoMinimo).HasPrecision(18, 2);
        lotes.HasIndex(x => x.EncerramentoUtc);

        var arrematantes = modelBuilder.Entity<Arrematante>();
        arrematantes.ToTable("arrematantes", table =>
            table.HasCheckConstraint("ck_arrematantes_cpf_formato", "\"Cpf\" ~ '^[0-9]{11}$'"));
        arrematantes.Property(x => x.Nome).HasMaxLength(200).IsRequired();
        arrematantes.Property(x => x.Email).HasMaxLength(320).IsRequired();
        arrematantes.Property(x => x.Cpf).HasMaxLength(11).IsRequired();
        arrematantes.Property(x => x.FirebaseUid).HasMaxLength(128);
        arrematantes.HasIndex(x => x.Cpf).IsUnique();
        arrematantes.HasIndex(x => x.FirebaseUid).IsUnique();

        var lances = modelBuilder.Entity<Lance>();
        lances.ToTable("lances", table => table.HasCheckConstraint("ck_lances_valor", "\"Valor\" > 0"));
        lances.Property(x => x.Valor).HasPrecision(18, 2);
        lances.HasOne(x => x.Lote).WithMany(x => x.Lances).HasForeignKey(x => x.LoteId).OnDelete(DeleteBehavior.Restrict);
        lances.HasOne(x => x.Arrematante).WithMany(x => x.Lances).HasForeignKey(x => x.ArrematanteId).OnDelete(DeleteBehavior.Restrict);
        lances.HasIndex(x => new { x.LoteId, x.DataUtc });
    }
}
