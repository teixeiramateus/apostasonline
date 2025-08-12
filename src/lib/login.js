document.getElementById("formLogin").addEventListener("submit", async function(e) {
      e.preventDefault();

      const email = document.getElementById("email").value;
      const senha = document.getElementById("senha").value;

      try {
        const resp = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, senha })
        });

        const data = await resp.json();
        if (data.ok) {
          localStorage.setItem("usuarioLogado", JSON.stringify({ nome: data.nome, email, tipo: data.tipo }));
          if (data.tipo === "admin") {
            window.location.href = "admin/paginaAdmin.html";
          } else {
            window.location.href = "default/PaginaInicial.html";
          }
        } else {
          alert(data.msg);
        }
      } catch (err) {
        console.error(err);
        alert("Erro de conexão com o servidor");
      }
    });