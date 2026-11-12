const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'usos_ia'
});

db.connect((erro) => {
    if (erro) {
        console.log('Erro ao conectar com o banco:', erro);
    } else {
        console.log('Banco de dados conectado!');
    }
});

module.exports = db;