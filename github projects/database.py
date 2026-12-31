from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

db_url = "postgresql+psycopg2://postgres:password@localhost:5432/narasimha"#narasimha is the database name and password is the password for the database and localhost is the host name and 5432 is the port number
engine=create_engine(db_url)
session=sessionmaker(autocommit=False, autoflush=False, bind=engine)