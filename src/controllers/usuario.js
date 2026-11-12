const db = require('../db');

exports.listar = (req, res) => {
    const sql = 'SELECT id, nome, email FROM usuario';

    db.query(sql, (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao listar usuários' });
        }

        res.json(resultado);
    });
};

exports.buscar = (req, res) => {
    const sql = 'SELECT id, nome, email FROM usuario WHERE id = ?';

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao buscar usuário' });
        }

        if (resultado.length === 0) {
            return res.status(404).json({ mensagem: 'Usuário não encontrado' });
        }

        res.json(resultado[0]);
    });
};

exports.cadastrar = (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos' });
    }

    const sql = 'INSERT INTO usuario (nome, email, senha) VALUES (?, ?, PASSWORD(?))';

    db.query(sql, [nome, email, senha], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao cadastrar usuário' });
        }

        res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso',
            id: resultado.insertId
        });
    });
};

exports.alterar = (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email) {
        return res.status(400).json({ mensagem: 'Informe nome e email' });
    }

    let sql = 'UPDATE usuario SET nome = ?, email = ?';
    let dados = [nome, email];

    if (senha) {
        sql += ', senha = PASSWORD(?)';
        dados.push(senha);
    }

    sql += ' WHERE id = ?';
    dados.push(req.params.id);

    db.query(sql, dados, (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao alterar usuário' });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Usuário não encontrado' });
        }

        res.json({ mensagem: 'Usuário alterado com sucesso' });
    });
};

exports.excluir = (req, res) => {
    const sql = 'DELETE FROM usuario WHERE id = ?';

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({
                mensagem: 'Não foi possível excluir o usuário. Verifique se existem registros de uso de IA.'
            });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Usuário não encontrado' });
        }

        res.json({ mensagem: 'Usuário excluído com sucesso' });
    });
};

exports.login = (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ mensagem: 'Informe email e senha' });
    }

    const sql = `
        SELECT id, nome, email
        FROM usuario
        WHERE email = ? AND senha = PASSWORD(?)
    `;

    db.query(sql, [email, senha], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao realizar login' });
        }

        if (resultado.length === 0) {
            return res.status(401).json({ mensagem: 'Email ou senha incorretos' });
        }

        res.json({
            mensagem: 'Login realizado com sucesso',
            usuario: resultado[0]
        });
    });
};