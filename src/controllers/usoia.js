const db = require('../db');

exports.listar = (req, res) => {
    const sql = 'SELECT * FROM usoia';

    db.query(sql, (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao listar usos de IA' });
        }

        res.json(resultado);
    });
};

exports.buscar = (req, res) => {
    const sql = 'SELECT * FROM usoia WHERE id = ?';

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao buscar uso de IA' });
        }

        if (resultado.length === 0) {
            return res.status(404).json({ mensagem: 'Uso de IA não encontrado' });
        }

        res.json(resultado[0]);
    });
};

exports.cadastrar = (req, res) => {
    const {
        usuarioId,
        sistema,
        tipo,
        finalidade,
        tecnologia,
        nivelRisco,
        revisaoHumana
    } = req.body;

    if (!usuarioId || !sistema || !finalidade || !tecnologia) {
        return res.status(400).json({ mensagem: 'Preencha os campos obrigatórios' });
    }

    const sql = `
        INSERT INTO usoia
        (usuarioId, sistema, tipo, finalidade, tecnologia, nivelRisco, revisaoHumana)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        usuarioId,
        sistema,
        tipo || 'Empresa',
        finalidade,
        tecnologia,
        nivelRisco || 'Baixo',
        revisaoHumana === undefined ? true : revisaoHumana
    ], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao cadastrar uso de IA' });
        }

        res.status(201).json({
            mensagem: 'Uso de IA cadastrado com sucesso',
            id: resultado.insertId
        });
    });
};

exports.alterar = (req, res) => {
    const {
        usuarioId,
        sistema,
        tipo,
        finalidade,
        tecnologia,
        nivelRisco,
        revisaoHumana
    } = req.body;

    if (!usuarioId || !sistema || !tipo || !finalidade || !tecnologia || !nivelRisco || revisaoHumana === undefined) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos' });
    }

    const sql = `
        UPDATE usoia
        SET usuarioId = ?, sistema = ?, tipo = ?, finalidade = ?,
        tecnologia = ?, nivelRisco = ?, revisaoHumana = ?
        WHERE id = ?
    `;

    db.query(sql, [
        usuarioId,
        sistema,
        tipo,
        finalidade,
        tecnologia,
        nivelRisco,
        revisaoHumana,
        req.params.id
    ], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao alterar uso de IA' });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Uso de IA não encontrado ou sem alterações' });
        }

        res.json({ mensagem: 'Uso de IA alterado com sucesso' });
    });
};

exports.excluir = (req, res) => {
    const sql = 'DELETE FROM usoia WHERE id = ?';

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao excluir uso de IA' });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Uso de IA não encontrado' });
        }

        res.json({ mensagem: 'Uso de IA excluído com sucesso' });
    });
};

exports.resumo = (req, res) => {
    const sql = `
        SELECT nivelRisco, COUNT(*) AS total
        FROM usoia
        GROUP BY nivelRisco
    `;

    db.query(sql, (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao gerar resumo' });
        }

        const resumo = {
            Alto: 0,
            Medio: 0,
            Baixo: 0
        };

        resultado.forEach((item) => {
            resumo[item.nivelRisco] = item.total;
        });

        res.json(resumo);
    });
};