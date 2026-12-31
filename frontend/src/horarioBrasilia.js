const brasilia = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// Interpreta o campo datetime-local como horário de Brasília, independentemente do computador.
export function paraUtc(valor) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(valor);
  if (!partes) throw new Error('Informe uma data e hora válidas.');
  const desejado = Date.UTC(
    ...[
      Number(partes[1]),
      Number(partes[2]) - 1,
      ...partes.slice(3).map(Number),
    ],
  );
  let instante = desejado;
  for (let i = 0; i < 3; i++) {
    const componentes = Object.fromEntries(
      brasilia.formatToParts(new Date(instante)).map((p) => [p.type, p.value]),
    );
    const representado = Date.UTC(
      Number(componentes.year),
      Number(componentes.month) - 1,
      Number(componentes.day),
      Number(componentes.hour),
      Number(componentes.minute),
    );
    const diferenca = desejado - representado;
    if (diferenca === 0) return new Date(instante).toISOString();
    instante += diferenca;
  }
  throw new Error('Horário inválido no fuso de Brasília.');
}
