import re


WEIGHTS = {
    "correctness": 35,
    "relevance": 25,
    "examples": 20,
    "clarity": 20,
}


def starter_questions(role: str, profile: dict) -> list[dict]:
    role_clean = role.strip()
    skills = [item.get("name", "") for item in profile.get("skills", []) if item.get("name")]
    skill = skills[0] if skills else "a core technology in your stack"
    projects = profile.get("projects", [])
    project_topic = projects[0].get("name", "a project") if projects else "a project you have built"

    plans = [
        ("Introduction", "easy", f"Introduce yourself and explain why you are interested in the {role_clean} role."),
        ("Role Knowledge", "medium", f"What are the most important responsibilities and foundational concepts for a {role_clean}?"),
        ("Technical Deep Dive", "medium", f"Explain {skill}, including a practical situation where you used it."),
        ("Project Explanation", "medium", f"Describe {project_topic}: your contribution, design choices, and trade-offs."),
        ("Troubleshooting", "hard", f"Suppose a {role_clean} service has an unexpected production issue. How would you investigate it systematically?"),
        ("Behavioral", "medium", "Tell me about a difficult technical problem, how you approached it, and what you learned."),
    ]
    return [
        {
            "id": f"q{index}",
            "category": category,
            "difficulty": difficulty,
            "text": text,
            "criteria_json": WEIGHTS,
        }
        for index, (category, difficulty, text) in enumerate(plans, start=1)
    ]
