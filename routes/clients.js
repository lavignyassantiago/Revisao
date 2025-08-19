const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all clients
router.get('/', async (req, res) => {
    try {
        const [clients] = await pool.execute('SELECT * FROM clients ORDER BY created_at DESC');
        res.json(clients);
    } catch (error) {
        console.error(error); // Log the error for debugging
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET single client
router.get('/:id', async (req, res) => {
    try {
        const [client] = await pool.execute('SELECT * FROM clients WHERE client_id = ?', [req.params.id]);

        if (client.length === 0) {
            return res.status(404).json({ error: 'Cliente não encontrado' });
        }

        res.json(client[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST create client
router.post('/', async (req, res) => {
    const { name, email, address } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Nome e email são obrigatórios' });
    }

    try {
        const [result] = await pool.execute(
            'INSERT INTO clients (name, email, address) VALUES (?, ?, ?)',
            [name, email, address]
        );

        res.status(201).json({
            client_id: result.insertId, // Correctly access insertId
            message: 'Cliente criado com sucesso'
        });
    } catch (error) {
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(409).json({ error: 'Email já cadastrado' });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
});

// PUT update client
router.put('/:id', async (req, res) => {
    const { name, email, address } = req.body;

    try {
        const [result] = await pool.execute(
            'UPDATE clients SET name = ?, email = ?, address = ? WHERE client_id = ?',
            [name, email, address, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Cliente não encontrado' });
        }

        res.json({ message: 'Cliente atualizado com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// DELETE client
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.execute(
            'DELETE FROM clients WHERE client_id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Cliente não encontrado' });
        }

        res.json({ message: 'Cliente excluído com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
