# # here the data models for the application are defined. Each model represents a table in the database and includes fields that correspond to the columns of the table. The models also include methods for querying and manipulating the data stored in the database.
# class products:
#     id: int
#     name: str
#     description: str
#     price:int
#     stock:int
#     def __init__(self, id: int, name: str, description: str, price:int, stock:int):
#         self.id = id
#         self.name = name
#         self.description = description
#         self.price = price
#         self.stock = stock

# here use for data validation to avoid the error in the data type and also use for data serialization and deserialization

# from pydantic import BaseModel
# no need to write the init method because pydantic will automatically generate it for you based on the fields defined in the model.
# def __init__(self, id: int, name: str, description: str, price:int, quantity:int):
#         self.id = id
#         self.name = name
#         self.description = description
#         self.price = price
#         self.quantity = quantity


from pydantic import BaseModel
class products(BaseModel):
    id: int
    name: str
    description: str
    price:int
    quantity:int