const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/lib", express.static(path.join(__dirname, "lib")));

// -------------------- ROTAS PRINCIPAIS --------------------
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "login.html"));
});

// -------------------- USUÁRIOS --------------------
const dbPath = path.join(__dirname, "usuarios.json");

function carregarUsuarios() {
  if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, "[]", "utf8");
  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function salvarUsuarios(usuarios) {
  fs.writeFileSync(dbPath, JSON.stringify(usuarios, null, 2), "utf8");
}

app.post("/api/cadastrar", (req, res) => {
  const { nome, email, senha, tipo, saldo } = req.body;
  if (!email || !senha) return res.json({ ok: false, msg: "Email e senha obrigatórios!" });

  let usuarios = carregarUsuarios();
  if (usuarios.find(u => u.email === email)) return res.json({ ok: false, msg: "Usuário já cadastrado!" });

  usuarios.push({ nome, email, senha, tipo, saldo });
  salvarUsuarios(usuarios);

  res.json({ ok: true, msg: "Cadastro realizado com sucesso!" });
});

app.post("/api/login", (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return res.json({ ok: false, msg: "Email e senha obrigatórios!" });

  let usuarios = carregarUsuarios();
  const usuario = usuarios.find(u => u.email === email && u.senha === senha);
  if (!usuario) return res.json({ ok: false, msg: "Email ou senha incorretos!" });

  res.json({ ok: true, tipo: usuario.tipo, nome: usuario.nome, saldo: usuario.saldo });
});

app.post("/api/movimentar", (req, res) => {
  const { email, operacao, valor } = req.body;

  let usuarios = carregarUsuarios();
  let usuario = usuarios.find(u => u.email === email);
  if (!usuario) return res.json({ ok: false, msg: "Usuário não encontrado!" });

  if (operacao === "sacar") {
    if (valor <= 0) return res.json({ ok: false, msg: "O valor precisa ser maior que zero!" });
    if (usuario.saldo < valor) return res.json({ ok: false, msg: "Saldo insuficiente!" });
    usuario.saldo -= valor;
  } else if (operacao === "depositar") {
    if (valor <= 0) return res.json({ ok: false, msg: "O valor precisa ser maior que zero!" });
    usuario.saldo += valor;
  } else return res.json({ ok: false, msg: "Operação inválida!" });

  salvarUsuarios(usuarios);
  res.json({ ok: true, novoSaldo: usuario.saldo, msg: "Operação realizada com sucesso!" });
});

// -------------------- JOGOS --------------------
const jogosPath = path.join(__dirname, "jogos.json");

function carregarJogos() {
  if (!fs.existsSync(jogosPath)) fs.writeFileSync(jogosPath, "[]", "utf8");
  return JSON.parse(fs.readFileSync(jogosPath, "utf8"));
}

function salvarJogos(jogos) {
  fs.writeFileSync(jogosPath, JSON.stringify(jogos, null, 2), "utf8");
}

app.post("/api/registrar-jogo", (req, res) => {
  const { time1, time2, data, odd1, oddEmpate, odd2, resultado } = req.body;
  if (!time1 || !time2 || !data || !odd1 || !oddEmpate || !odd2) {
    return res.json({ ok: false, msg: "Todos os campos são obrigatórios!" });
  }

  let jogos = carregarJogos();
  const novoId = jogos.length > 0 ? jogos[jogos.length - 1].id + 1 : 1;

  const novoJogo = { id: novoId, time1, time2, data, odd1, oddEmpate, odd2, resultado };
  jogos.push(novoJogo);
  salvarJogos(jogos);

  res.json({ ok: true, msg: "Jogo registrado com sucesso!", jogo: novoJogo });
});

app.get("/api/listar-jogos", (req, res) => {
  res.json(carregarJogos());
});

// -------------------- APOSTAS --------------------
const apostasPath = path.join(__dirname, "apostas.json");

function carregarApostas() {
  if (!fs.existsSync(apostasPath)) fs.writeFileSync(apostasPath, "[]", "utf8");
  return JSON.parse(fs.readFileSync(apostasPath, "utf8"));
}

function salvarApostas(apostas) {
  fs.writeFileSync(apostasPath, JSON.stringify(apostas, null, 2), "utf8");
}

app.post("/api/criar-aposta", (req, res) => {
  const { apostador, apostasSelecionadas, oddTotal, tipo, valor } = req.body;

  if (!apostador || !apostasSelecionadas || !valor || valor <= 0) {
    return res.status(400).json({ error: "Dados da aposta inválidos!" });
  }

  let usuarios = carregarUsuarios();
  const usuario = usuarios.find(u => u.email === apostador);
  if (!usuario) return res.status(400).json({ error: "Usuário não encontrado!" });

  if (usuario.saldo < valor) {
    return res.status(400).json({ error: "Saldo insuficiente!" });
  }

  usuario.saldo -= valor;
  salvarUsuarios(usuarios);

  const apostasPath = path.join(__dirname, "apostas.json");
  if (!fs.existsSync(apostasPath)) fs.writeFileSync(apostasPath, "[]", "utf8");
  const apostas = JSON.parse(fs.readFileSync(apostasPath, "utf8"));

  const novaAposta = {
    id: apostas.length > 0 ? apostas[apostas.length - 1].id + 1 : 1,
    apostador,
    apostasSelecionadas,
    oddTotal,
    tipo,
    valor,
    resultado: "indefinido"
  };

  apostas.push(novaAposta);
  fs.writeFileSync(apostasPath, JSON.stringify(apostas, null, 2), "utf8");

  res.json({ ok: true, msg: "Aposta registrada com sucesso!", novoSaldo: usuario.saldo });
});

// -------------------- SERVIDOR --------------------
app.listen(3000, () => console.log("Servidor rodando na porta 3000"));
