const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/lib", express.static(path.join(__dirname, "src", "lib")));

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
    const { nome, email, senha, tipo = "default" } = req.body;
    if (!email || !senha) {
        return res.json({ ok: false, msg: "Email e senha obrigatórios!" });
    }

    let usuarios = carregarUsuarios();
    if (usuarios.find(u => u.email === email)) {
        return res.json({ ok: false, msg: "Usuário já cadastrado!" });
    }

    usuarios.push({ nome, email, senha, tipo });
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

    res.json({ ok: true, tipo: usuario.tipo, nome: usuario.nome });
});

app.listen(3000, () => console.log("Servidor rodando na porta 3000"));