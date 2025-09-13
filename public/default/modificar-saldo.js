 function mostrarMenu() {
      const menu = document.getElementById('menuPerfil');
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }

     document.addEventListener("DOMContentLoaded", () => {
  const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

  if (usuario && usuario.saldo !== undefined) {
    const saldoEl = document.querySelector(".saldo");
    saldoEl.textContent = `R$ ${usuario.saldo.toFixed(2)}`;

    const saldoMain = document.querySelector(".saldo-atual");
    saldoMain.textContent = `R$ ${usuario.saldo.toFixed(2)}`;
  } else {
    console.error("Usuário não encontrado ou saldo ausente.");
  }
});

document.querySelector(".movimentar-btn").addEventListener("click", async () => {
  const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
  const valor = Number(document.getElementById("valor").value);
  const operacao = document.querySelector("input[name='operacao']:checked").value;

  if (!valor || valor <= 0) {
    alert("Informe um valor válido!");
    return;
  }

  try {
    const resp = await fetch("/api/movimentar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: usuario.email, operacao, valor })
    });

    const data = await resp.json();

    if (!data.ok) {
      alert(data.msg);
      return;
    }

    usuario.saldo = data.novoSaldo;
    localStorage.setItem("usuarioLogado", JSON.stringify(usuario));

    document.querySelector(".saldo").textContent = `R$ ${usuario.saldo.toFixed(2)}`;
    document.querySelector(".saldo-atual").textContent = `R$ ${usuario.saldo.toFixed(2)}`;

    alert(data.msg);
    if (data.ok) {
          window.location.href = "PaginaInicial.html";
        }

  } catch (err) {
    console.error(err);
    alert("Erro ao conectar com o servidor!");
  }
});
