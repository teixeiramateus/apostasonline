  let apostasSelecionadas = [];

  window.mostrarMenu = function() {
  const menu = document.getElementById('menuPerfil');
  menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
}

  async function carregarJogos() {
    try {
      const resp = await fetch("/api/listar-jogos-disponiveis");
      const jogos = await resp.json();

      const container = document.getElementById("jogosContainer");
      container.innerHTML = "";

      jogos.forEach(jogo => {
        const card = document.createElement("div");
        card.classList.add("Card-jogos");

        card.innerHTML = `
          <div class="times">
            <span>${jogo.time1} vs ${jogo.time2}</span>
            <small>Data: ${jogo.data}</small>
          </div>
          <div class="odds">
            <button jogo-id="${jogo.id}" data-pick="${jogo.time1}" data-odd="${jogo.odd1}">
              ${jogo.time1} (${jogo.odd1})
            </button>
            <button jogo-id="${jogo.id}" data-pick="Empate" data-odd="${jogo.oddEmpate}">
              Empate (${jogo.oddEmpate})
            </button>
            <button jogo-id="${jogo.id}" data-pick="${jogo.time2}" data-odd="${jogo.odd2}">
              ${jogo.time2} (${jogo.odd2})
            </button>
          </div>
        `;

        container.appendChild(card);
      });
      document.querySelectorAll('.odds button').forEach(btn => {
        btn.addEventListener('click', () => {
          const jogoId = btn.getAttribute("jogo-id");
          const odd = parseFloat(btn.getAttribute("data-odd"));
          const pick = btn.getAttribute("data-pick");

          if (btn.classList.contains("selected")) {
            btn.classList.remove("selected");
            apostasSelecionadas = apostasSelecionadas.filter(a => a.jogoId !== jogoId);
          } else {
            const sibs = btn.parentElement.querySelectorAll('button');
            sibs.forEach(s => s.classList.remove('selected'));

            btn.classList.add("selected");
            apostasSelecionadas = apostasSelecionadas.filter(a => a.jogoId !== jogoId);
            apostasSelecionadas.push({ jogoId, odd, pick });
          }

          atualizarApostaInfo();
        });
      });
    } catch (err) {
      console.error("Erro ao carregar jogos:", err);
    }
  }

  function atualizarApostaInfo() {
  const infoBox = document.querySelector(".aposta-info");
  if (!infoBox) return;

  if (apostasSelecionadas.length === 0) {
    infoBox.innerHTML = `<span>Nenhuma aposta selecionada</span>`;
    return;
  }

  const totalOdd = apostasSelecionadas.reduce((acc, a) => acc * a.odd, 1).toFixed(2);
  const tipo = apostasSelecionadas.length > 1 ? "Múltipla" : apostasSelecionadas[0].pick;

  const valor = parseFloat(document.getElementById("valorAposta").value) || 0;

  const retornoBase = valor * totalOdd;
  const cashback = valor * 0.10;
  const retornoTotal = retornoBase + cashback;

  infoBox.innerHTML = `
    <span>Aposta selecionada: ${tipo}</span>
    <span>Odd total: ${totalOdd}</span>
    <span>Valor apostado: R$ ${valor.toFixed(2)}</span>
    <span>Cashback esperado: R$ ${cashback.toFixed(2)}</span>
    <span>Retorno esperado total: R$ ${retornoTotal.toFixed(2)}</span>
  `;
}

  document.addEventListener("input", e => {
    if (e.target.id === "valorAposta") {
      atualizarApostaInfo();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

    if (usuario && usuario.saldo !== undefined) {
      const saldoEl = document.querySelector(".saldo");
      saldoEl.textContent = `R$ ${usuario.saldo.toFixed(2)}`;
    } else {
      console.error("Usuário não encontrado ou saldo ausente.");
    }

    carregarJogos();
  });

 document.getElementById('enviarAposta').addEventListener('click', async () => {
  const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
  if (!usuario) {
    alert("Você precisa estar logado para apostar.");
    return;
  }

  if (apostasSelecionadas.length === 0) {
    alert("Selecione pelo menos uma aposta.");
    return;
  }

  const valor = parseFloat(document.getElementById("valorAposta").value);
  if (!valor || valor <= 0) {
    alert("Digite um valor válido para apostar.");
    return;
  }

  const tipo = apostasSelecionadas.length > 1 ? "Múltipla" : "Simples";

  const aposta = {
    apostador: usuario.email,
    apostasSelecionadas,
    oddTotal: apostasSelecionadas.reduce((acc, a) => acc * a.odd, 1).toFixed(2),
    tipo,
    valor
  };

  try {
    const resp = await fetch("/api/criar-aposta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(aposta)
    });

    const data = await resp.json();
    if (resp.ok) {
      alert("Aposta registrada com sucesso!");

      usuario.saldo = data.novoSaldo;
      document.querySelector(".saldo").textContent = `R$ ${usuario.saldo.toFixed(2)}`;
      localStorage.setItem("usuarioLogado", JSON.stringify(usuario));

      window.location.href = "PaginaInicial.html";
    } else {
      alert("Erro: " + data.error);
    }
  } catch (err) {
    console.error("Erro ao enviar aposta:", err);
    alert("Erro ao conectar com o servidor.");
  }
});