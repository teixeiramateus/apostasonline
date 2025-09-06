import {verificarSenha} from "/lib/library.js"
    document.getElementById("formCadastro").addEventListener("submit", async function(event) {
      event.preventDefault();

      const nome = document.getElementById("nome").value;
      const email = document.getElementById("email").value;
      const senha = document.getElementById("senha").value;

      const resultadoSenha = verificarSenha(senha);
      if (resultadoSenha !== true) {
        alert(resultadoSenha);
        return;
      }

      try {
        const resp = await fetch("/api/cadastrar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome, email, senha, tipo: "default", saldo: 0 })
        });

        const data = await resp.json();
        alert(data.msg);
        if (data.ok) {
          window.location.href = "login.html";
        }
      } catch (err) {
        console.error(err);
        alert("Erro de conexão com o servidor");
      }
    });