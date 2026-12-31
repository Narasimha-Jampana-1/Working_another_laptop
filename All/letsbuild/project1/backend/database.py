import mysql.connector


# MySQL database tho connect avvadaniki ee function use chestham
def get_db():
    return mysql.connector.connect(
        host="localhost",       # Mana local computer lo MySQL run avuthundi
        user="root",            # MySQL username
        password="password",    # Mee MySQL password
        database="project1", # Mana database peru (Workbench lo create chesindi)
    )