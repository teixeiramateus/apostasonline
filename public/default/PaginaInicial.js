   function mostrarMenu() {
      const menu = document.getElementById('menuPerfil');
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }

   document.addEventListener("DOMContentLoaded", () => {
  const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

  async function carregarJogos() {
  try {
    const resp = await fetch("/api/listar-jogos-disponiveis");
    const jogos = await resp.json();

    const lista = document.getElementById("lista-jogos");
    lista.innerHTML = "";

    if (jogos.length === 0) {
      lista.textContent = "Nenhum jogo cadastrado.";
      return;
    }

    jogos.forEach(jogo => {
      const div = document.createElement("div");
      div.classList.add("jogo-item");
      div.textContent = `${jogo.time1} vs ${jogo.time2} - ${jogo.data} | Odds: ${jogo.odd1} / ${jogo.oddEmpate} / ${jogo.odd2}`;
      lista.appendChild(div);
    });
  } catch (err) {
    console.error("Erro ao carregar jogos:", err);
  }
}

  if (usuario && usuario.saldo !== undefined) {
    const saldoEl = document.querySelector(".saldo");
    saldoEl.textContent = `R$ ${usuario.saldo.toFixed(2)}`;
  } else {
    console.error("Usuário não encontrado ou saldo ausente.");
  }
  carregarJogos();
});

async function carregarHistorico() {
  const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
  if (!usuario) return;

  try {
    const resp = await fetch("/api/listar-apostas");
    const todasApostas = await resp.json();

    const minhasApostas = todasApostas.filter(a => a.apostador === usuario.email);

    const container = document.getElementById("historicoContainer");
    if (!container) return;
    container.innerHTML = "";

    minhasApostas.forEach(aposta => {
      const valor = aposta.valor;
      const oddTotal = parseFloat(aposta.oddTotal);
      const cashback = valor * 0.10;
      const retornoTotal = valor * oddTotal + cashback;

      const card = document.createElement("div");
      card.classList.add("Card-jogos");
      card.innerHTML = `
        <div class="aposta-detalhes">
          <span>Tipo: ${aposta.tipo}</span>
          <span>Valor Apostado: R$ ${valor.toFixed(2)}</span>
          <span>Odd Total: ${oddTotal.toFixed(2)}</span>
          <span>Cashback: R$ ${cashback.toFixed(2)}</span>
          <span>Retorno: R$ ${retornoTotal.toFixed(2)}</span>
        </div>
        <div class="aposta-selecionadas">
          ${aposta.apostasSelecionadas.map(sel => `
            <span>${sel.pick} (Odd: ${sel.odd})</span>
          `).join('')}
        </div>
      `;
      container.appendChild(card);
    });

    if (minhasApostas.length === 0) {
      container.innerHTML = "<span>Você ainda não fez nenhuma aposta.</span>";
    }
  } catch (err) {
    console.error("Erro ao carregar histórico de apostas:", err);
  }
}

document.addEventListener("DOMContentLoaded", carregarHistorico);