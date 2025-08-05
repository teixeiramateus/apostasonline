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
}
if (resultadoAposta==="sucesso") {
    return saldoEmConta+(valorApostado*cashback)+(valorApostado*ODD);
}
else {
    return saldoEmConta-(valorApostado*cashback);
}




const removerSaldo=( saldo, valor) => {
  const saldoFinal=saldo-valor
  return saldoFinal;
}
const adicionarSaldo=(saldo, valor) => {
  const saldoFinal=saldo+valor
  return saldoFinal
}
function gerarRelatorioUsuario(acoes) {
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