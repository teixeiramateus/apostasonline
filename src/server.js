const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const dbPath = path.join(__dirname, "usuarios.json");
const jogosPath = path.join(__dirname, "jogos.json");
const apostasPath = path.join(__dirname, "apostas.json");

// -------------------- FUNÇÕES AUXILIARES --------------------
function carregarUsuarios() {
  if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, "[]", "utf8");
  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function salvarUsuarios(usuarios) {
  fs.writeFileSync(dbPath, JSON.stringify(usuarios, null, 2), "utf8");
}

function carregarJogos() {
  if (!fs.existsSync(jogosPath)) fs.writeFileSync(jogosPath, "[]", "utf8");
  return JSON.parse(fs.readFileSync(jogosPath, "utf8"));
}

function salvarJogos(jogos) {
  fs.writeFileSync(jogosPath, JSON.stringify(jogos, null, 2), "utf8");
}

function carregarApostas() {
  if (!fs.existsSync(apostasPath)) fs.writeFileSync(apostasPath, "[]", "utf8");
  return JSON.parse(fs.readFileSync(apostasPath, "utf8"));
}

function salvarApostas(apostas) {
  fs.writeFileSync(apostasPath, JSON.stringify(apostas, null, 2), "utf8");
}

// -------------------- USUÁRIOS --------------------
app.post("/api/cadastrar", (req, res) => {
  const { nome, email, senha, tipo, saldo } = req.body;
  if (!email || !senha) return res.json({ ok: false, msg: "Email e senha obrigatórios!" });

  let usuarios = carregarUsuarios();
  if (usuarios.find(u => u.email === email)) return res.json({ ok: false, msg: "Usuário já cadastrado!" });

  usuarios.push({ nome, email, senha, tipo, saldo });
  salvarUsuarios(usuarios);

  res.json({ ok: true, msg: "Cadastro realizado com sucesso!" });
});

// -------------------- LOGIN COM ATUALIZAÇÃO DE APOSTAS --------------------
app.post("/api/login", (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return res.json({ ok: false, msg: "Email e senha obrigatórios!" });

  let usuarios = carregarUsuarios();
  let usuario = usuarios.find(u => u.email === email && u.senha === senha);
  if (!usuario) return res.json({ ok: false, msg: "Email ou senha incorretos!" });

  // -------------------- PROCESSAR APOSTAS --------------------
  let apostas = carregarApostas();
  let jogos = carregarJogos();

  let alterouSaldo = false;

  apostas.forEach(aposta => {
    if (aposta.apostador === email && aposta.resultado === "indefinido") {
      if (aposta.tipo === "Simples") {
        const selecao = aposta.apostasSelecionadas[0];
        const jogo = jogos.find(j => j.id == selecao.jogoId);
        if (jogo && jogo.resultado !== "indefinido" && jogo.resultado === selecao.pick) {
          aposta.resultado = "sucesso";
          usuario.saldo += aposta.valor * selecao.odd + (0.1 * aposta.valor);
          alterouSaldo = true;
        }
      } else if (aposta.tipo === "Múltipla") {
        let todosAcertaram = aposta.apostasSelecionadas.every(selecao => {
          const jogo = jogos.find(j => j.id == selecao.jogoId);
          return jogo && jogo.resultado !== "indefinido" && jogo.resultado === selecao.pick;
        });
        if (todosAcertaram) {
          aposta.resultado = "sucesso";
          usuario.saldo += aposta.valor * parseFloat(aposta.oddTotal) + (0.1 * aposta.valor);
          alterouSaldo = true;
        }
      }
    }
  });

  if (alterouSaldo) salvarUsuarios(usuarios);
  salvarApostas(apostas);

  res.json({ ok: true, tipo: usuario.tipo, nome: usuario.nome, saldo: usuario.saldo });
});

// -------------------- MOVIMENTAÇÃO --------------------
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

app.get("/api/listar-jogos-disponiveis", (req, res) => {
  const jogos = carregarJogos();
  const jogosDisponiveis = jogos.filter(jogo => jogo.resultado === "indefinido");
  res.json(jogosDisponiveis);
});

app.post("/api/definir-resultado", (req, res) => {
  const { id, resultado } = req.body;
  if (!id || !resultado) return res.status(400).json({ erro: "ID e resultado são obrigatórios." });

  let jogos = carregarJogos();
  const jogo = jogos.find(j => j.id === id);
  if (!jogo) return res.status(404).json({ erro: "Jogo não encontrado." });

  jogo.resultado = resultado;
  salvarJogos(jogos);

  res.json({ sucesso: true, jogo });
});

// -------------------- APOSTAS --------------------
app.post("/api/criar-aposta", (req, res) => {
  const { apostador, apostasSelecionadas, oddTotal, tipo, valor } = req.body;
  if (!apostador || !apostasSelecionadas || !valor || valor <= 0) {
    return res.status(400).json({ error: "Dados da aposta inválidos!" });
  }

  let usuarios = carregarUsuarios();
  const usuario = usuarios.find(u => u.email === apostador);
  if (!usuario) return res.status(400).json({ error: "Usuário não encontrado!" });
  if (usuario.saldo < valor) return res.status(400).json({ error: "Saldo insuficiente!" });

  usuario.saldo -= valor;
  salvarUsuarios(usuarios);

  let apostas = carregarApostas();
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
  salvarApostas(apostas);

  res.json({ ok: true, msg: "Aposta registrada com sucesso!", novoSaldo: usuario.saldo });
});

app.get("/api/listar-apostas", (req, res) => {
  const apostas = carregarApostas();
  res.json(apostas);
});

// -------------------- PÁGINAS --------------------
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "login.html"));
});

app.use(express.static("public"));
app.use("/lib", express.static(path.join(__dirname, "lib")));

// -------------------- SERVIDOR --------------------
app.listen(3000, () => console.log("Servidor rodando na porta 3000"));
