const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// --- Middleware ---
// Enable Cross-Origin Resource Sharing for all routes
app.use(cors());
// Enable parsing of JSON request bodies
app.use(express.json());
// Serve static files (HTML, CSS, JS) from the current directory
app.use(express.static(__dirname));

// --- Helper Functions ---
const readData = async () => {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
};

const writeData = async (data) => {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
};

// --- API Endpoints ---

// GET /api/data - Retrieve all items
app.get('/api/data', async (req, res) => {
    try {
        const data = await readData();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: 'Error reading data file.' });
    }
});

// POST /api/data - Create a new item
app.post('/api/data', async (req, res) => {
    try {
        const data = await readData();
        const newId = data.length > 0 ? Math.max(...data.map(item => item.id)) + 1 : 1;
        const newItem = { id: newId, ...req.body };
        
        data.push(newItem);
        await writeData(data);
        
        res.status(201).json(newItem);
    } catch (error) {
        res.status(500).json({ message: 'Error creating new item.' });
    }
});

// PUT /api/data/:id - Update an existing item
app.put('/api/data/:id', async (req, res) => {
    try {
        const data = await readData();
        const idToUpdate = parseInt(req.params.id);
        const index = data.findIndex(item => item.id === idToUpdate);

        if (index === -1) {
            return res.status(404).json({ message: 'Item not found.' });
        }

        data[index] = { ...data[index], ...req.body, id: idToUpdate };
        await writeData(data);

        res.json(data[index]);
    } catch (error) {
        res.status(500).json({ message: 'Error updating item.' });
    }
});

// DELETE /api/data/:id - Delete an item
app.delete('/api/data/:id', async (req, res) => {
    try {
        const data = await readData();
        const idToDelete = parseInt(req.params.id);
        const newData = data.filter(item => item.id !== idToDelete);

        await writeData(newData);
        res.status(204).send(); // No content to send back
    } catch (error) {
        res.status(500).json({ message: 'Error deleting item.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});