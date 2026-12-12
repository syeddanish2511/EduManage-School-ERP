import pytest
from app import create_app

@pytest.fixture
def client(tmp_path):
    database = tmp_path / "test_school.db"
    app = create_app({"TESTING": True, "DATABASE_PATH": str(database)})
    with app.test_client() as test_client:
        yield test_client

def test_seeded_students_and_classes_exist(client):
    assert len(client.get("/api/students").get_json()) >= 6
    assert len(client.get("/api/classes").get_json()) == 2

def test_search_and_class_filter_work_together(client):
    response = client.get("/api/students?search=ADM00&class_id=2")
    assert response.status_code == 200
    assert all(student["class_id"] == 2 for student in response.get_json())
    assert len(response.get_json()) == 3

def test_required_fields_are_validated(client):
    response = client.post("/api/students", json={})
    assert response.status_code == 400
    assert "name" in response.get_json()["errors"]
    assert "admission_number" in response.get_json()["errors"]

def test_duplicate_admission_number_is_rejected(client):
    response = client.post("/api/students", json={
        "name": "New Student", "admission_number": "ADM001", "class_id": 1
    })
    assert response.status_code == 409
    assert "admission_number" in response.get_json()["errors"]

def test_new_student_is_saved(client):
    response = client.post("/api/students", json={
        "name": "Nina Thomas", "admission_number": "ADM100", "class_id": 1
    })
    assert response.status_code == 201
    assert response.get_json()["name"] == "Nina Thomas"
    saved = client.get("/api/students?search=ADM100").get_json()
    assert len(saved) == 1
