"""
# //here import fastapi libeary
from fastapi import FastAPI 
# here  access the data from models.py file
from models import products


#use fastapi to create an instance of the FastAPI class
app = FastAPI()

#access the method from the fastapi
@app.get("/")# it is a end point when user access the root url it will return the message
def access():
    return {"Created by Narasimha Message": "Welcome to FastAPI!"}

@app.get("/hello")# it is a end point when user access the root url it will return the message
def hello():    
    return {"Created by Narasimha Message": "Hello, FastAPI!"}
# op http://127.0.0.1:8000/hello ->serveroutput: {"Created by Narasimha Message": "Hello, FastAPI!"}

getproducts = [
    products(id=1, name="iPhone", description="Best smartphone ever!", price=9999, stock=100),
    products(id=2, name="iPad", description="Perfect for productivity!", price=10000, stock=50),
    products(id=3, name="MacBook", description="Powerful laptop for professionals!", price=20000, stock=30),
    products(id=4, name="Apple Watch", description="Stay connected on the go!", price=5000, stock=200),
    products(id=5, name="AirPods", description="Wireless earbuds with great sound quality!", price=3000, stock=150),
    products(id=6, name="Apple TV", description="Stream your favorite shows and movies!", price=8000, stock=80),
    products(id=7, name="HomePod", description="Smart speaker with amazing sound!", price=7000, stock=60),
    products(id=8, name="iMac", description="All-in-one desktop computer!", price=25000, stock=20),
    products(id=9, name="Mac Mini", description="Compact desktop computer!", price=15000, stock=40),
    products(id=10, name="Magic Keyboard", description="Wireless keyboard with great typing experience!", price=4000, stock=70),
    products(id=11, name="Magic Mouse", description="Wireless mouse with precision tracking!", price=3500, stock=90)
]
@app.get("/products") # it is a end point when user access the root url it will return the message
def get_products():
    return {"products": getproducts}


# here specifically access the product by id from the list of products
@app.get("/products/{id}") # it is a end point when user access the root url it will return the message
def get_product_by_id(id: int):
    # here check if the id is valid or not error handling
    for check in getproducts:
        if check.id == id:
            return {"product is": check}
    return {"Message": "Product is not found"} # here id-1 because the list index starts from 0 and the id starts from 1


# here  add the product to the list of products using post method
@app.post("/products") # it is a end point when user access the root url it will return the message
def add_product(product: products):#product: products  first product is constructer and second products is class name
    getproducts.append(product)
    return {"Message": "Product added successfully!"}



    # here update the product in the list of products using put method
@app.put("/products")
def update_product(id:int,products:products):
    for check in getproducts:
        if check.id == id:

            # or
            # for i in range(len(getproducts)):
            #     if getproducts[i].id == id:
            #         getproducts[i] = products
            #         return {"Message": "Product updated successfully!"}

            # here update the product details using the values from the products object passed in the request body
            # check.name = products.name
            # check.description = products.description
            # check.price = products.price
            # check.quantity = products.quantity


            getproducts[id]=products
            return {"Message": "Product updated successfully!"}
    return {"Message": "Product is not found"}


#here delete the product from the list of products using delete method

@app.delete("/products")
def delete_product(id:int):
    for i in range(len(getproducts)):
        if getproducts[i].id==id:
            del getproducts[i]
            return {"Message": "Product deleted successfully!"}
    return {"Message": "Product is not found"}

    """


# after dataconnection with database.py and database_models.py we can use the database instead of the list of products in main.py file.
# //here import fastapi libeary
from fastapi import FastAPI ,Depends
# here  access the data from models.py file
import database_models
from models import products

# ingection of the database session into the endpoint functions using the Depends function from FastAPI. This allows the endpoint functions to access the database session and perform database operations.
from sqlalchemy.orm import Session

#database connection
from database import session,engine
import database_models

# CORSMS (Cross-Origin Resource Sharing) is a security feature implemented by web browsers that restricts web pages from making requests to a different domain than the one that served the web page. It is used to prevent malicious websites from accessing resources on another domain without permission.
from fastapi.middleware.cors import CORSMiddleware

#use fastapi to create an instance of the FastAPI class
app = FastAPI()

#configure CORS middleware to allow requests from the frontend application running on http://localhost:3001. This is necessary because the frontend and backend are running on different ports, and without this configuration, the browser would block requests from the frontend to the backend due to CORS policy.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001"],  # Allow requests from any origin
    allow_methods=["*"]  # Allow all HTTP methods
)



database_models.base.metadata.create_all(bind=engine)






#access the method from the fastapi
@app.get("/")# it is a end point when user access the root url it will return the message
def access():
    return {"Created by Narasimha Message": "Welcome to FastAPI!"}

@app.get("/hello")# it is a end point when user access the root url it will return the message
def hello():    
    return {"Created by Narasimha Message": "Hello, FastAPI!"}
# op http://127.0.0.1:8000/hello ->serveroutput: {"Created by Narasimha Message": "Hello, FastAPI!"}

getproducts = [
    products(id=1, name="iPhone", description="Best smartphone ever!", price=9999, quantity=100),
    products(id=2, name="iPad", description="Perfect for productivity!", price=10000, quantity=50),
    products(id=3, name="MacBook", description="Powerful laptop for professionals!", price=20000, quantity=30),
    products(id=4, name="Apple Watch", description="Stay connected on the go!", price=5000, quantity=200),
    products(id=5, name="AirPods", description="Wireless earbuds with great sound quality!", price=3000, quantity=150),
    products(id=6, name="Apple TV", description="Stream your favorite shows and movies!", price=8000, quantity=80),
    products(id=7, name="HomePod", description="Smart speaker with amazing sound!", price=7000, quantity=60),
    products(id=8, name="iMac", description="All-in-one desktop computer!", price=25000, quantity=20),
    products(id=9, name="Mac Mini", description="Compact desktop computer!", price=15000, quantity=40),
    products(id=10, name="Magic Keyboard", description="Wireless keyboard with great typing experience!", price=4000, quantity=70),
    products(id=11, name="Magic Mouse", description="Wireless mouse with precision tracking!", price=3500, quantity=90)
]

#this above list is add to the database using sqlalchemy orm and also use for data validation to avoid the error in the data type and also use for data serialization and deserialization

# def push_products_to_db():
#     db=session()
#     for product in getproducts:
#         db.add(database_models.products(**getproducts.model_dump()))
#     db.commit()
# push_products_to_db()

# datadependencys here
def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()




def pushdata_products_to_db():
    db = session()

    if db.query(database_models.narasimha).count() == 0:
        for product in getproducts:
            db.add(database_models.narasimha(**product.model_dump()))

        db.commit()

    db.close()

pushdata_products_to_db()




#fetch all products ----------------------------------------------------------------------------------------------
@app.get("/products/") # it is a end point when user access the root url it will return the message
def get_products(db: Session=Depends(get_db)): # here use for data validation to avoid the error in the data type and also use for data serialization and deserialization
    db_products = db.query(database_models.narasimha).all()
    return db_products


# here specifically access the product by id from the list of products
@app.get("/products/{id}") # it is a end point when user access the root url it will return the message
def get_product_by_id(id: int,db: Session=Depends(get_db)): # here use for data validation to avoid the error in the data type and also use for data serialization and deserialization
    db_product = db.query(database_models.narasimha).filter(database_models.narasimha.id == id).first()
    if db_product:
        return db_product
    return "Product is not found" # here id-1 because the list index starts from 0 and the id starts from 1


# here  add the product to the list of products using post method-------------------------------------------------------------------------------------------------------------------------------------------------
@app.post("/products/") # it is a end point when user access the root url it will return the message
def add_product(product: products,db: Session=Depends(get_db)):#product: products  first product is constructer and second products is class name
    # getproducts.append(product)
     db.add(database_models.narasimha(**product.model_dump()))
     db.commit()
     return "Product added successfully!"



# here update the product in the list of products using put method
@app.put("/products/{id}") # it is a end point when user access the root url it will return the message
def update_product(id:int,products:products,db: Session=Depends(get_db)):
    db_product = db.query(database_models.narasimha).filter(database_models.narasimha.id == id).first()
    if db_product:
        db_product.name = products.name
        db_product.description = products.description
        db_product.price = products.price
        db_product.quantity = products.quantity
        db.commit()
        return "Product updated successfully!"
    return "Product is not found"

 #delete the product from the list of products using delete method
@app.delete("/products/{id}") # it is a end point when user access the root url it will return the message
def delete_product(id:int,db: Session=Depends(get_db)):
    db_product = db.query(database_models.narasimha).filter(database_models.narasimha.id == id).first()
    if db_product:
        db.delete(db_product)
        db.commit()
        return "Product deleted successfully!"
    return "Product is not found"
