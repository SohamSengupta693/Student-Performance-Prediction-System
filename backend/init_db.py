"""Database initialization script for creating tables and seeding sample data."""
from app import create_app
from extensions import db
from seed import seed_initial_data


def init_database():
    app = create_app()
    with app.app_context():
        db.create_all()
        inserted = seed_initial_data()
        print(f"Database initialized. Seeded {inserted} sample students.")


if __name__ == "__main__":
    init_database()
