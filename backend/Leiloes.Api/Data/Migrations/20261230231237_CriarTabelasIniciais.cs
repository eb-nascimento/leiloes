using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Leiloes.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class CriarTabelasIniciais : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "arrematantes",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nome = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Email = table.Column<string>(type: "character varying(320)", maxLength: 320, nullable: false),
                    Cpf = table.Column<string>(type: "character varying(11)", maxLength: 11, nullable: false),
                    FirebaseUid = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_arrematantes", x => x.Id);
                    table.CheckConstraint("ck_arrematantes_cpf_formato", "\"Cpf\" ~ '^[0-9]{11}$'");
                });

            migrationBuilder.CreateTable(
                name: "lotes",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Tipo = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Titulo = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Descricao = table.Column<string>(type: "text", nullable: false),
                    ImagemUrl = table.Column<string>(type: "text", nullable: false),
                    ValorInicial = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    IncrementoMinimo = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    AberturaUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EncerramentoUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lotes", x => x.Id);
                    table.CheckConstraint("ck_lotes_periodo", "\"EncerramentoUtc\" > \"AberturaUtc\"");
                    table.CheckConstraint("ck_lotes_tipo", "\"Tipo\" IN ('veiculo', 'imovel')");
                    table.CheckConstraint("ck_lotes_valores", "\"ValorInicial\" > 0 AND \"IncrementoMinimo\" > 0");
                });

            migrationBuilder.CreateTable(
                name: "lances",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    LoteId = table.Column<long>(type: "bigint", nullable: false),
                    ArrematanteId = table.Column<long>(type: "bigint", nullable: false),
                    Valor = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    DataUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lances", x => x.Id);
                    table.CheckConstraint("ck_lances_valor", "\"Valor\" > 0");
                    table.ForeignKey(
                        name: "FK_lances_arrematantes_ArrematanteId",
                        column: x => x.ArrematanteId,
                        principalTable: "arrematantes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_lances_lotes_LoteId",
                        column: x => x.LoteId,
                        principalTable: "lotes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_arrematantes_Cpf",
                table: "arrematantes",
                column: "Cpf",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_arrematantes_FirebaseUid",
                table: "arrematantes",
                column: "FirebaseUid",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_lances_ArrematanteId",
                table: "lances",
                column: "ArrematanteId");

            migrationBuilder.CreateIndex(
                name: "IX_lances_LoteId_DataUtc",
                table: "lances",
                columns: new[] { "LoteId", "DataUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_lotes_EncerramentoUtc",
                table: "lotes",
                column: "EncerramentoUtc");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "lances");

            migrationBuilder.DropTable(
                name: "arrematantes");

            migrationBuilder.DropTable(
                name: "lotes");
        }
    }
}
