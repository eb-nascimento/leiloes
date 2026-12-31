-- Dados fictícios para demonstração. Não altera nem apaga registros existentes.
-- Os horários são relativos à primeira execução; reexecutar não recria os lotes.
BEGIN;
LOCK TABLE lotes IN SHARE ROW EXCLUSIVE MODE;

INSERT INTO lotes ("Tipo", "Titulo", "Descricao", "ImagemUrl", "ValorInicial", "IncrementoMinimo", "AberturaUtc", "EncerramentoUtc")
SELECT v.tipo, v.titulo, v.descricao, v.imagem, v.inicial, v.incremento,
       CURRENT_TIMESTAMP + v.abertura, CURRENT_TIMESTAMP + v.encerramento
FROM (VALUES
    ('veiculo', 'Sedã urbano 2021 — demonstração', 'Lote fictício de um sedã para demonstração.', 'https://images.pexels.com/photos/4753032/pexels-photo-4753032.jpeg?auto=compress&cs=tinysrgb&w=900', 42500.00, 500.00, INTERVAL '-1 day', INTERVAL '7 days'),
    ('veiculo', 'Veículo de passeio 2020 — demonstração', 'Lote fictício de veículo de passeio para demonstração.', 'https://images.pexels.com/photos/7400548/pexels-photo-7400548.jpeg?auto=compress&cs=tinysrgb&w=900', 29000.00, 500.00, INTERVAL '-2 days', INTERVAL '5 days'),
    ('imovel', 'Casa residencial — demonstração', 'Lote fictício de imóvel residencial para demonstração.', 'https://images.pexels.com/photos/7587880/pexels-photo-7587880.jpeg?auto=compress&cs=tinysrgb&w=900', 240000.00, 5000.00, INTERVAL '-1 day', INTERVAL '10 days'),
    ('veiculo', 'Sedã compacto 2019 — demonstração', 'Lote fictício de sedã compacto para demonstração.', 'https://images.pexels.com/photos/9827758/pexels-photo-9827758.jpeg?auto=compress&cs=tinysrgb&w=900', 35000.00, 500.00, INTERVAL '1 day', INTERVAL '8 days'),
    ('imovel', 'Casa com jardim — demonstração', 'Lote fictício de casa com jardim para demonstração.', 'https://images.pexels.com/photos/30278097/pexels-photo-30278097.jpeg?auto=compress&cs=tinysrgb&w=900', 185000.00, 5000.00, INTERVAL '2 days', INTERVAL '9 days'),
    ('veiculo', 'Sedã de passeio 2018 — demonstração', 'Lote fictício encerrado para demonstração.', 'https://images.pexels.com/photos/5180908/pexels-photo-5180908.jpeg?auto=compress&cs=tinysrgb&w=900', 27000.00, 500.00, INTERVAL '-10 days', INTERVAL '-1 day')
) AS v(tipo, titulo, descricao, imagem, inicial, incremento, abertura, encerramento)
WHERE NOT EXISTS (
    SELECT 1 FROM lotes existente
    WHERE existente."Titulo" = v.titulo AND existente."Descricao" = v.descricao
);

COMMIT;
