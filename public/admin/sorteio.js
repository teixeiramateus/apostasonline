import { sortearAposta } from "/lib/library.js";
async function carregarJogos() {
  try {
    const resp = await fetch("/api/listar-jogos");
    const jogos = await resp.json();

    const container = document.getElementById("jogosContainer");
    container.innerHTML = "";

    jogos
      .filter(jogo => jogo.resultado === "indefinido")
      .forEach(jogo => {
        const card = document.createElement("div");
        card.classList.add("card-jogo");

        card.innerHTML = `
          <div class="info">
            <strong>${jogo.time1} vs ${jogo.time2}</strong>
            <span>Data: ${jogo.data}</span>
            <span>Resultado: ${jogo.resultado}</span>
          </div>
          <div class="acoes">
            <button class="btn-sortear" data-id="${jogo.id}" data-time1="${jogo.time1}" data-time2="${jogo.time2}">
              Sortear Resultado
            </button>
          </div>
        `;

        container.appendChild(card);
      });

    document.querySelectorAll(".btn-sortear").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = parseInt(btn.getAttribute("data-id"));
        const time1 = btn.getAttribute("data-time1");
        const time2 = btn.getAttribute("data-time2");

        let sorteado = sortearAposta();
        if (sorteado === "time 1") sorteado = time1;
        if (sorteado === "time 2") sorteado = time2;

        try {
          const resp = await fetch("/api/definir-resultado", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, resultado: sorteado })
          });

          const data = await resp.json();
          if (resp.ok) {
            alert(`Resultado sorteado: ${sorteado}`);
            location.reload();
          } else {
            alert("Erro: " + data.msg);
          }
        } catch (err) {
          console.error("Erro ao definir resultado:", err);
          alert("Erro ao conectar com o servidor.");
        }
      });
    });

  } catch (err) {
    console.error("Erro ao carregar jogos:", err);
  }
}
    document.addEventListener("DOMContentLoaded", carregarJogos);