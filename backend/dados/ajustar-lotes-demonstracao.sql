-- Atualiza apenas os dois lotes originais de demonstração que ainda não têm lances.
BEGIN;
UPDATE lotes SET "Tipo" = 'imovel', "Titulo" = 'Casa com jardim — demonstração',
    "Descricao" = 'Lote fictício de casa com jardim para demonstração.',
    "ImagemUrl" = 'https://images.pexels.com/photos/30278097/pexels-photo-30278097.jpeg?auto=compress&cs=tinysrgb&w=900',
    "ValorInicial" = 185000.00, "IncrementoMinimo" = 5000.00
WHERE "Titulo" = 'Veículo urbano 2022 — demonstração'
  AND "Descricao" = 'Lote fictício de veículo urbano para demonstração.'
  AND NOT EXISTS (SELECT 1 FROM lances WHERE "LoteId" = lotes."Id");

UPDATE lotes SET "ImagemUrl" = 'https://images.pexels.com/photos/5180908/pexels-photo-5180908.jpeg?auto=compress&cs=tinysrgb&w=900'
WHERE "Titulo" = 'Sedã de passeio 2018 — demonstração'
  AND "Descricao" = 'Lote fictício encerrado para demonstração.'
  AND "ImagemUrl" = 'https://images.pexels.com/photos/4753032/pexels-photo-4753032.jpeg?auto=compress&cs=tinysrgb&w=900'
  AND NOT EXISTS (SELECT 1 FROM lances WHERE "LoteId" = lotes."Id");
COMMIT;
