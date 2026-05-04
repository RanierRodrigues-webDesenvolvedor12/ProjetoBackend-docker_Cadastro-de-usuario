const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: "localhost",
  port: 5433, // use a mesma porta que funcionou no DBeaver
  user: "ranier",
  password: "ranier123",
  database: "cadastro_db",
});

app.get("/", (req, res) => {
  res.send("API funcionando corretamente!");
});

app.post("/usuarios", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({
      erro: "Nome, email e senha são obrigatórios.",
    });
  }

  try {
    const resultado = await pool.query(
      "INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3) RETURNING *",
      [nome, email, senha]
    );

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      usuario: resultado.rows[0],
    });
  } catch (error) {
    console.error(error);

    if (error.code === "23505") {
      return res.status(400).json({
        erro: "Este email já está cadastrado.",
      });
    }

    return res.status(500).json({
      erro: "Erro ao cadastrar usuário.",
    });
  }
});

app.get("/usuarios", async (req, res) => {
  try {
    const resultado = await pool.query(
      "SELECT id, nome, email, criado_em FROM usuarios ORDER BY id ASC"
    );

    return res.json(resultado.rows);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      erro: "Erro ao buscar usuários.",
    });
  }
});

app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});