import os
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS

def connect_db():
    conn = sqlite3.connect(os.environ.get("DATABASE_PATH", os.path.join(os.path.dirname(__file__), "school.db")))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def create_app(test_config=None):
    app = Flask(__name__)
    app.config.update({"TESTING": False})
    if test_config:
        app.config.update(test_config)
    CORS(app)

    def db():
        path = app.config.get("DATABASE_PATH")
        conn = sqlite3.connect(path or os.path.join(os.path.dirname(__file__), "school.db"))
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def initialize_database():
        conn = db()
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS classes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                admission_number TEXT NOT NULL UNIQUE,
                class_id INTEGER NOT NULL,
                FOREIGN KEY (class_id) REFERENCES classes(id)
            );
        """)
        if conn.execute("SELECT COUNT(*) FROM classes").fetchone()[0] == 0:
            conn.executemany("INSERT INTO classes(name) VALUES (?)", [("Class 9",), ("Class 10",)])
        if conn.execute("SELECT COUNT(*) FROM students").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO students(name, admission_number, class_id) VALUES (?, ?, ?)",
                [
                    ("Sara Shaikh", "ADM004", 1),
                    ("Arjun Mehta", "ADM005", 1),
                    ("Zoya Ansari", "ADM006", 1),
                    ("Aarav Sharma", "ADM001", 2),
                    ("Aisha Khan", "ADM002", 2),
                    ("Rahul Patil", "ADM003", 2),
                ],
            )
        conn.commit()
        conn.close()

    initialize_database()

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "message": "EduManage API is running"})

    @app.get("/api/classes")
    def get_classes():
        conn = db()
        rows = conn.execute("SELECT id, name FROM classes ORDER BY name").fetchall()
        conn.close()
        return jsonify([dict(row) for row in rows])

    @app.get("/api/students")
    def get_students():
        search = request.args.get("search", "").strip()
        class_id = request.args.get("class_id", "").strip()
        sql = """
            SELECT students.id, students.name, students.admission_number,
                   students.class_id, classes.name AS class_name
            FROM students JOIN classes ON students.class_id = classes.id
            WHERE (LOWER(students.name) LIKE LOWER(?) OR LOWER(students.admission_number) LIKE LOWER(?))
        """
        params = [f"%{search}%", f"%{search}%"]
        if class_id:
            if not class_id.isdigit():
                return jsonify({"error": "Class filter must be a valid class ID."}), 400
            sql += " AND students.class_id = ?"
            params.append(int(class_id))
        sql += " ORDER BY students.name COLLATE NOCASE"
        conn = db()
        rows = conn.execute(sql, params).fetchall()
        conn.close()
        return jsonify([dict(row) for row in rows])

    @app.post("/api/students")
    def create_student():
        data = request.get_json(silent=True) or {}
        name = str(data.get("name", "")).strip()
        admission_number = str(data.get("admission_number", "")).strip()
        class_id = data.get("class_id")
        errors = {}
        if not name:
            errors["name"] = "Student name is required."
        if not admission_number:
            errors["admission_number"] = "Admission number is required."
        if not class_id:
            errors["class_id"] = "Please select a class."
        elif not str(class_id).isdigit():
            errors["class_id"] = "Please select a valid class."
        if errors:
            return jsonify({"errors": errors}), 400

        conn = db()
        if conn.execute("SELECT id FROM students WHERE LOWER(admission_number) = LOWER(?)", (admission_number,)).fetchone():
            conn.close()
            return jsonify({"errors": {"admission_number": "This admission number already exists."}}), 409
        if not conn.execute("SELECT id FROM classes WHERE id = ?", (int(class_id),)).fetchone():
            conn.close()
            return jsonify({"errors": {"class_id": "Please select a valid class."}}), 400
        try:
            cursor = conn.execute(
                "INSERT INTO students(name, admission_number, class_id) VALUES (?, ?, ?)",
                (name, admission_number, int(class_id)),
            )
            student_id = cursor.lastrowid
            row = conn.execute("""
                SELECT students.id, students.name, students.admission_number,
                       students.class_id, classes.name AS class_name
                FROM students JOIN classes ON students.class_id = classes.id
                WHERE students.id = ?
            """, (student_id,)).fetchone()
            conn.commit()
            result = dict(row)
            conn.close()
            return jsonify(result), 201
        except sqlite3.IntegrityError:
            conn.close()
            return jsonify({"errors": {"admission_number": "This admission number already exists."}}), 409

    return app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
