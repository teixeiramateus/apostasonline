   const verificarSenha = (senha) => {
     const comprimentoMinimo = 6;
     const tamanho=senha.length
     if (tamanho < comprimentoMinimo) {
      return `A senha deve ter no mínimo ${comprimentoMinimo} caracteres.`;
    }
    const temMaiuscula = /[A-Z]/.test(senha);
    const temNumero = /[0-9]/.test(senha);
    if (!temMaiuscula || !temNumero) {
      return "A senha deve conter ao menos uma letra maiuscula e um numero.";
    }
    return "Senha válida.";
  }

 const sortearAposta=() =>{
  const numeroSorteado = Math.floor(Math.random() * 3) + 1;

  if (numeroSorteado === 1) {
    return "Derrota";
  } else if (numeroSorteado === 2) {
    return "Empate";
  } else {
    return "Vitória";
  }
}
const verificarSucesso=(escolha,resultado)=>{
    if (escolha===resultado){
        return "sucesso";
    }
    else{
        return "fracasso";
    }
}
const calcularGanhos=(escolha,resultado,valorApostado,saldoEmConta,ODD)=>{
    const resultadoAposta=verificarSucesso(escolha,resultado)
    const cashback = 0.10

if (resultadoAposta==="sucesso") {
    return saldoEmConta+(valorApostado*cashback)+(valorApostado*ODD);
}
else {
    return saldoEmConta-(valorApostado*cashback);
}}

const removerSaldo=(saldo,valor) => {
  const saldoFinal=saldo-valor
  return saldoFinal;
}
const adicionarSaldo=(saldo, valor) => {
  const saldoFinal=saldo+valor
  return saldoFinal
}
const gerarRelatorioUsuario=(acoes) => {
  const relatorio = {
    totalApostas: 0,
    totalDepositado: 0,
    totalSacado: 0,
    totalGanho: 0,
    totalPerdido: 0,
    historico: []
  };

  for (const acao of acoes) {
    const { tipo, valor, data } = acao;

    relatorio.historico.push(`${data} - ${tipo.toUpperCase()} R$${valor.toFixed(2)}`);
    switch (tipo) {
      case 'aposta':
        relatorio.totalApostas += valor;
        break;
      case 'deposito':
        relatorio.totalDepositado += valor;
        break;
      case 'saque':
        relatorio.totalSacado += valor;
        break;
      case 'ganho':
        relatorio.totalGanho += valor;
        break;
      case 'perda':
        relatorio.totalPerdido += valor;
        break;
      default:
        console.warn(`Ação desconhecida: ${tipo}`);
    }
  }

  return relatorio;
}
const salvarAposta = (descricao, valor) => {
  const apostas = JSON.parse(localStorage.getItem("apostas")) || [];

  apostas.push({
    descricao,
    valor,
    data: new Date().toLocaleString("pt-BR")
  });

  localStorage.setItem("apostas", JSON.stringify(apostas));
};
const exibirApostas = (containerId) => {
  const container = document.getElementById(containerId);
  const apostas = JSON.parse(localStorage.getItem("apostas")) || [];

  if (!container) return;

  if (apostas.length === 0) {
    container.innerHTML = "<p>Nenhuma aposta registrada ainda.</p>";
    return;
  }

  const lista = document.createElement("ul");
  lista.style.listStyle = "none";
  lista.style.padding = "0";

  apostas.forEach((aposta) => {
    const item = document.createElement("li");
    item.style.marginBottom = "15px";
    item.innerHTML = `
      <strong>${aposta.descricao}</strong><br>
      Valor: R$ ${Number(aposta.valor).toFixed(2)}<br>
      Data: ${aposta.data}
      <hr />
    `;
    lista.appendChild(item);
  });

  container.appendChild(lista);
};

 module.exports = {
  verificarSenha,
  sortearAposta,
  calcularGanhos,
  verificarSucesso,
  adicionarSaldo,
  removerSaldo,
  gerarRelatorioUsuario,
  salvarAposta,
  exibirApostas
};