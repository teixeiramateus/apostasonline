 function toggleMenu() {
      const menu = document.getElementById('menuPerfil');
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }

    document.querySelector(".registrar-btn").addEventListener("click", async () => {
  const jogo = {
    time1: document.getElementById("time1").value,
    time2: document.getElementById("time2").value,
    data: document.getElementById("data").value,
    odd1: parseFloat(document.getElementById("odd1").value),
    oddEmpate: parseFloat(document.getElementById("oddEmpate").value),
    odd2: parseFloat(document.getElementById("odd2").value),
    resultado: "indefinido"
  };

  try {
    const resp = await fetch("/api/registrar-jogo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(jogo)
    });

    const data = await resp.json();
    alert(data.msg);

    if (data.ok) {
      window.location.href = "PaginaAdmin.html";
    }
  } catch (err) {
    console.error("Erro ao registrar jogo:", err);
    alert("Erro de conexão com o servidor");
  }
});