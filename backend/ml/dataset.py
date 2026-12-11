import numpy as np
import pandas as pd


def generate_synthetic_dataset(n_samples: int = 1000, random_state: int = 42) -> pd.DataFrame:
    """
    Generate a clearly labeled synthetic academic dataset for development and testing.

    Input features:
      - attendance_percentage (0-100)
      - previous_exam_marks (0-100)
      - assignment_marks (0-100)
      - internal_marks (0-100)

    Target:
      - performance_category: Excellent, Good, Average, At Risk
    """
    rng = np.random.default_rng(random_state)

    attendance = rng.uniform(35.0, 100.0, size=n_samples)
    previous_exam = np.clip(0.50 * attendance + rng.normal(24.0, 14.0, size=n_samples), 15.0, 100.0)
    assignment = np.clip(0.45 * attendance + 0.35 * previous_exam + rng.normal(12.0, 10.0, size=n_samples), 20.0, 100.0)
    internal = np.clip(0.40 * attendance + 0.45 * previous_exam + rng.normal(10.0, 10.0, size=n_samples), 20.0, 100.0)

    categories = []
    for att, exam, assign, intern in zip(attendance, previous_exam, assignment, internal):
        weighted_score = 0.25 * att + 0.40 * exam + 0.15 * assign + 0.20 * intern
        if att < 60.0 or exam < 45.0 or weighted_score < 52.0:
            categories.append("At Risk")
        elif weighted_score >= 82.0 and att >= 80.0 and exam >= 78.0:
            categories.append("Excellent")
        elif weighted_score >= 68.0 and att >= 70.0:
            categories.append("Good")
        else:
            categories.append("Average")

    return pd.DataFrame(
        {
            "attendance_percentage": np.round(attendance, 2),
            "previous_exam_marks": np.round(previous_exam, 2),
            "assignment_marks": np.round(assignment, 2),
            "internal_marks": np.round(internal, 2),
            "performance_category": categories,
        }
    )
