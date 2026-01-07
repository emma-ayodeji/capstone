const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(bodyParser.json());


const JWT_SECRET = 'supersecretkey'; 

const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
    }
});


const authenticate = (req, res, next) => {
    const token = req.headers['authorization'];
    if(!token) return res.status(401).send('Access denied');

    try {
        const payload = jwt.verify(token.split(' ')[1], JWT_SECRET);
        req.user = payload;
        next();
    } catch (err) {
        res.status(401).send('Invalid token');
    }
};

const optionalAuthenticate = (req, res, next) => {
    const token = req.headers['authorization'];
    if (token) {
        try {
            const payload = jwt.verify(token.split(' ')[1], JWT_SECRET);
            req.user = payload;
        } catch (err) {
            req.user = null;
        }
    } else {
        req.user = null;
    }
    next();
};

// crud : products
app.get('/products', optionalAuthenticate, (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, name, price, category FROM Products';
    let params = [];
    if (req.user && req.user.role === 'customer') {
        query += ' WHERE user_id = ?';
        params.push(req.user.id);
    }
    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);
    db.all(query, params, (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
});

app.get('/products/:id', optionalAuthenticate, (req, res) => {
    const id = req.params.id;
    let query = 'SELECT * FROM Products WHERE id=?';
    let params = [id];
    if (req.user && req.user.role === 'customer') {
        query += ' AND user_id = ?';
        params.push(req.user.id);
    }
    db.get(query, params, (err, row) => {
        if(err) return res.status(500).send(err);
        if(!row) return res.status(404).send('Product not found');
        

        db.all(
            'SELECT s.id, s.name FROM Services s JOIN Product_Service_Relation ps ON s.id = ps.service_id WHERE ps.product_id=?',
            [id],
            (err2, services) => {
                if(err2) return res.status(500).send(err2);
                res.json({ ...row, services });
            }
        );
    });
});


app.post('/products', authenticate, (req, res) => {
    if(req.user.role === 'guest') return res.status(403).send('Guests cannot modify');
    const { name, description, price, category } = req.body;
    if(!name || !price) return res.status(400).send('Name and price required');

    db.run('INSERT INTO Products (name, description, price, category, user_id) VALUES (?, ?, ?, ?, ?)',
        [name, description, price, category, req.user.id], function(err) {
            if(err) return res.status(500).send(err);
            res.json({ id: this.lastID });
        });
});

app.put('/products/:id', authenticate, (req, res) => {
    if(req.user.role === 'guest') return res.status(403).send('Guests cannot modify');
    const { name, description, price, category } = req.body;
    if(!name || !price) return res.status(400).send('Name and price required');
    let query = 'UPDATE Products SET name=?, description=?, price=?, category=? WHERE id=?';
    let params = [name, description, price, category, req.params.id];
    if (req.user.role !== 'admin') {
        query += ' AND user_id = ?';
        params.push(req.user.id);
    }
    db.run(query, params, (err) => {
        if(err) return res.status(500).send(err);
        res.send('Product updated');
    });
});

app.delete('/products/:id', authenticate, (req, res) => {
    if(req.user.role === 'guest') return res.status(403).send('Guests cannot modify');
    let query = 'DELETE FROM Products WHERE id=?';
    let params = [req.params.id];
    if (req.user.role !== 'admin') {
        query += ' AND user_id = ?';
        params.push(req.user.id);
    }
    db.run(query, params, (err) => {
        if(err) return res.status(500).send(err);
        res.send('Product deleted');
    });
});

app.get('/services', optionalAuthenticate, (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const offset = (page - 1) * limit;
    let query = 'SELECT id, name, price, duration_minutes FROM Services';
    let params = [];
    if (req.user && req.user.role === 'customer') {
        query += ' WHERE user_id = ?';
        params.push(req.user.id);
    }
    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);
    db.all(query, params, (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
});

app.get('/services/:id', optionalAuthenticate, (req, res) => {
    const id = req.params.id;
    let query = 'SELECT * FROM Services WHERE id=?';
    let params = [id];
    if (req.user && req.user.role === 'customer') {
        query += ' AND user_id = ?';
        params.push(req.user.id);
    }
    db.get(query, params, (err, row) => {
        if(err) return res.status(500).send(err);
        if(!row) return res.status(404).send('Service not found');
        
        db.all(
            'SELECT p.id, p.name FROM Products p JOIN Product_Service_Relation ps ON p.id = ps.product_id WHERE ps.service_id=?',
            [id],
            (err2, products) => {
                if(err2) return res.status(500).send(err2);
                res.json({ ...row, products });
            }
        );
    });
});

app.post('/services', authenticate, (req, res) => {
    if(req.user.role === 'guest') return res.status(403).send('Guests cannot modify');
    const { name, description, price, duration_minutes } = req.body;
    if(!name || !price || !duration_minutes) return res.status(400).send('Name, price, and duration required');
    db.run('INSERT INTO Services (name, description, price, duration_minutes, user_id) VALUES (?, ?, ?, ?, ?)',
        [name, description, price, duration_minutes, req.user.id], function(err) {
            if(err) return res.status(500).send(err);
            res.json({ id: this.lastID });
        });
});

app.put('/services/:id', authenticate, (req, res) => {
    if(req.user.role === 'guest') return res.status(403).send('Guests cannot modify');
    const { name, description, price, duration_minutes } = req.body;
    if(!name || !price || !duration_minutes) return res.status(400).send('Name, price, and duration required');
    let query = 'UPDATE Services SET name=?, description=?, price=?, duration_minutes=? WHERE id=?';
    let params = [name, description, price, duration_minutes, req.params.id];
    if (req.user.role !== 'admin') {
        query += ' AND user_id = ?';
        params.push(req.user.id);
    }
    db.run(query, params, (err) => {
        if(err) return res.status(500).send(err);
        res.send('Service updated');
    });
});

app.delete('/services/:id', authenticate, (req, res) => {
    if(req.user.role === 'guest') return res.status(403).send('Guests cannot modify');
    let query = 'DELETE FROM Services WHERE id=?';
    let params = [req.params.id];
    if (req.user.role !== 'admin') {
        query += ' AND user_id = ?';
        params.push(req.user.id);
    }
    db.run(query, params, (err) => {
        if(err) return res.status(500).send(err);
        res.send('Service deleted');
    });
});

//auth
app.post('/register', async (req, res) => {
    const { username, password, role } = req.body;
    if(!username || !password) return res.status(400).send('Username and password required');

    const hash = await bcrypt.hash(password, 10);
    const role_id = role === 'admin' ? 1 : role === 'customer' ? 2 : 3;

    db.run('INSERT INTO Users (username, password_hash, role_id) VALUES (?, ?, ?)',
        [username, hash, role_id], function(err) {
            if(err) {
                if (err.errno === 19) {
                    res.status(400).send('Username already exists');
                } else {
                    res.status(500).send('Registration failed');
                }
            } else {
                res.send('User registered');
            }
        });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.get('SELECT u.id, u.username, u.password_hash, r.name as role FROM Users u JOIN Roles r ON u.role_id = r.id WHERE u.username=?', [username], async (err, user) => {
        if(err) return res.status(500).send(err);
        if(!user) return res.status(400).send('Invalid credentials');

        const match = await bcrypt.compare(password, user.password_hash);
        if(!match) return res.status(400).send('Invalid credentials');

        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    });
});

app.listen(3000, () => console.log('Server running on port 3000'));
