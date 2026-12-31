const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

async function solicitar(usuario, method, dados) {
  const token = await usuario.getIdToken();
  const resposta = await fetch(`${apiBase}/perfil`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(dados ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(dados ? { body: JSON.stringify(dados) } : {}),
  });
  if (!resposta.ok) {
    const erro = new Error(resposta.status === 409
      ? 'O CPF ou a conta já possui cadastro.'
      : 'Não foi possível acessar o cadastro. Confira seus dados e tente novamente.');
    erro.status = resposta.status;
    throw erro;
  }
  return resposta.json();
}

export const consultarPerfil = (usuario) => solicitar(usuario, 'GET');
export const salvarPerfil = (usuario, dados) => solicitar(usuario, 'POST', dados);
