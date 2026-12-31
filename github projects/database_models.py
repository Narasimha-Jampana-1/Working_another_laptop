from sqlalchemy import Column, column,Integer,String,Float
from sqlalchemy.ext.declarative import declarative_base

base=declarative_base()

class narasimha(base):
    __tablename__="products" #table name in the database
    id=Column(Integer,primary_key=True,index=True)
    name=Column(String)
    description=Column(String)
    price=Column(Float)
    quantity=Column(Integer)
