const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/lib", express.static(path.join(__dirname, "lib")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, ".." ,"public", "login.html"));
});

const dbPath = path.join(__dirname, "usuarios.json");

function carregarUsuarios() {
    if (!fs.existsSync(dbPath)) {
        fs.writeFileSync(dbPath, "[]", "utf8");
    }
    return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function salvarUsuarios(usuarios) {
    fs.writeFileSync(dbPath, JSON.stringify(usuarios, null, 2), "utf8");
}

app.post("/api/cadastrar", (req, res) => {
    const { nome, email, senha, tipo, saldo} = req.body;
    if (!email || !senha) {
        return res.json({ ok: false, msg: "Email e senha obrigatórios!" });
    }

    let usuarios = carregarUsuarios();
    if (usuarios.find(u => u.email === email)) {
        return res.json({ ok: false, msg: "Usuário já cadastrado!" });
    }

    usuarios.push({ nome, email, senha, tipo, saldo });
    salvarUsuarios(usuarios);

    res.json({ ok: true, msg: "Cadastro realizado com sucesso!" });
});

app.post("/api/login", (req, res) => {
    const { email, senha } = req.body;
    if (!email || !senha) {
        return res.json({ ok: false, msg: "Email e senha obrigatórios!" });
    }

    let usuarios = carregarUsuarios();
    let usuario = usuarios.find(u => u.email === email && u.senha === senha);

    if (!usuario) {
        return res.json({ ok: false, msg: "Email ou senha incorretos!" });
    }

    res.json({ ok: true, tipo: usuario.tipo, nome: usuario.nome, saldo:usuario.saldo});
});

app.post("/api/movimentar", (req, res) => {
  const { email, operacao, valor } = req.body;

  let usuarios = carregarUsuarios(); 
  let usuario = usuarios.find(u => u.email === email);

  if (!usuario) {
    return res.json({ ok: false, msg: "Usuário não encontrado!" });
  }

  if (operacao === "sacar") {
    if (valor <= 0) {
      return res.json({ ok: false, msg: "O valor precisa ser maior que zero!" });
    }
    if (usuario.saldo < valor) {
      return res.json({ ok: false, msg: "Saldo insuficiente para saque!" });
    }
    usuario.saldo -= valor;
  } else if (operacao === "depositar") {
    if (valor <= 0) {
      return res.json({ ok: false, msg: "O valor precisa ser maior que zero!" });
    }
    usuario.saldo += valor;
  } else {
    return res.json({ ok: false, msg: "Operação inválida!" });
  }

  salvarUsuarios(usuarios);

  return res.json({ ok: true, novoSaldo: usuario.saldo, msg: "Operação realizada com sucesso!" });
});
app.listen(3000, () => console.log("Servidor rodando na porta 3000"));