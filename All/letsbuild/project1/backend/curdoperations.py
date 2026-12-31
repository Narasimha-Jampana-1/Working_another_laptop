# database.py nundi get_db function ni import chesthunnam
from database import get_db


# User login cheyyadaniki (lekapothe kotha user ni create cheyyadaniki)
def login_or_register_user(email: str, password: str):
    db = get_db()                           # Database connection open chesthunnam
    cursor = db.cursor(dictionary=True)     # Result dictionary format lo ravadaniki

    # Ee email tho user mundhe unnara ani check chesthunnam
    cursor.execute("SELECT id, email, password FROM users WHERE email = %s", (email,))
    user = cursor.fetchone()                # Okka row mathrame fetch chesthunnam

    if not user:
        # User lekapothe kotha account database lo save chesthunnam (CREATE)
        cursor.execute(
            "INSERT INTO users (email, password) VALUES (%s, %s)",
            (email, password),
        )
        db.commit()                         # Data permanent ga save avvadaniki commit
        result = {"id": cursor.lastrowid, "email": email}
    elif user["password"] != password:
        # Password wrong aithe None return chesthunnam
        result = None
    else:
        # Email & password correct aithe user id, email return chesthunnam
        result = {"id": user["id"], "email": email}

    cursor.close()                          # Cursor close chesthunnam
    db.close()                              # Database connection close chesthunnam
    return result


# Database lo unna anni courses ni teesukuravadaniki (READ)
def get_all_courses():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM courses") # Anni courses select chesthunnam
    courses = cursor.fetchall()             # Anni rows list laaga teesukuntunnam
    cursor.close()
    db.close()
    return courses


# Specific user join ayina courses & progress choodadaniki (READ)
def get_user_courses(user_id: int):
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute(
        "SELECT course_id, completed_lessons FROM user_courses WHERE user_id = %s",
        (user_id,),
    )
    rows = cursor.fetchall()
    cursor.close()
    db.close()
    return rows


# User oka course lo join ayinappudu save cheyyadaniki (CREATE)
def join_user_course(user_id: int, course_id: str):
    db = get_db()
    cursor = db.cursor()
    # INSERT IGNORE ante same course malli join aithe duplicate error rakunda ignore chesthundi
    cursor.execute(
        "INSERT IGNORE INTO user_courses (user_id, course_id) VALUES (%s, %s)",
        (user_id, course_id),
    )
    db.commit()
    cursor.close()
    db.close()
    return {"status": "joined", "course_id": course_id}


# User next lesson complete chesinappudu progress +1 update cheyyadaniki (UPDATE)
def advance_user_lesson(user_id: int, course_id: str):
    db = get_db()
    cursor = db.cursor()
    # LEAST() valla total lessons kanna ekkuva count velladu
    cursor.execute(
        """
        UPDATE user_courses uc
        JOIN courses c ON c.id = uc.course_id
        SET uc.completed_lessons = LEAST(uc.completed_lessons + 1, c.lessons)
        WHERE uc.user_id = %s AND uc.course_id = %s
        """,
        (user_id, course_id),
    )
    db.commit()
    cursor.close()
    db.close()
    return {"status": "updated"}


# User course nundi Leave kottinappudu row delete cheyyadaniki (DELETE)
def remove_user_course(user_id: int, course_id: str):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "DELETE FROM user_courses WHERE user_id = %s AND course_id = %s",
        (user_id, course_id),
    )
    db.commit()
    cursor.close()
    db.close()
    return {"status": "removed"}