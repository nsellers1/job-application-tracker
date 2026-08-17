const express = require("express");
const path = require("path");
const db = require("./database/database");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Get all applications
app.get("/api/applications", (req, res) => {
    const { search, status } = req.query;

    let sql = "SELECT * FROM applications WHERE 1=1";
    const params = [];

    if (search) {
        sql += " AND (company LIKE ? OR position LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
    }

    if (status && status !== "All") {
        sql += " AND status = ?";
        params.push(status);
    }

    sql += " ORDER BY created_at DESC";

    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(rows);
    });
});

// Create application
app.post("/api/applications", (req, res) => {
    const {
        company,
        position,
        location,
        status,
        date_applied,
        deadline,
        notes
    } = req.body;

    if (!company || !position) {
        return res.status(400).json({
            error: "Company and position are required."
        });
    }

    const sql = `
        INSERT INTO applications
        (company, position, location, status, date_applied, deadline, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            company,
            position,
            location,
            status || "Applied",
            date_applied,
            deadline,
            notes
        ],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                id: this.lastID,
                message: "Application added successfully."
            });
        }
    );
});

// Update application
app.put("/api/applications/:id", (req, res) => {
    const { id } = req.params;

    const {
        company,
        position,
        location,
        status,
        date_applied,
        deadline,
        notes
    } = req.body;

    const sql = `
        UPDATE applications
        SET company = ?,
            position = ?,
            location = ?,
            status = ?,
            date_applied = ?,
            deadline = ?,
            notes = ?
        WHERE id = ?
    `;

    db.run(
        sql,
        [
            company,
            position,
            location,
            status,
            date_applied,
            deadline,
            notes,
            id
        ],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({
                message: "Application updated successfully."
            });
        }
    );
});

// Delete application
app.delete("/api/applications/:id", (req, res) => {
    const { id } = req.params;

    db.run(
        "DELETE FROM applications WHERE id = ?",
        [id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({
                message: "Application deleted successfully."
            });
        }
    );
});

// Dashboard statistics
app.get("/api/stats", (req, res) => {
    const sql = `
        SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'Applied' THEN 1 ELSE 0 END) AS applied,
            SUM(CASE WHEN status = 'Interview' THEN 1 ELSE 0 END) AS interviews,
            SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offers,
            SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejected
        FROM applications
    `;

    db.get(sql, [], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(row);
    });
});

app.listen(PORT, () => {
    console.log(`Job Application Tracker running at http://localhost:${PORT}`);
});