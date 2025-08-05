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





const removerSaldo=( saldo, valor) => {
  const saldoFinal=saldo-valor
  return saldoFinal;
}
const adicionarSaldo=(saldo, valor) => {
  const saldoFinal=saldo+valor
  return saldoFinal
}

