import os
from dotenv import load_dotenv

load_dotenv("details.env")

host = os.getenv("DB_HOST")
port = os.getenv("DB_PORT")
password =os.getenv("DB_PASSWORD")
database = os.getenv("DB_NAME")

print(host)
print(port)
print(password)
print(database)




PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> & 'C:\Users\madha\AppData\Local\Python\pythoncore-3.14-64\python.exe' 'c:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend\main.py'
Traceback (most recent call last):
  File "c:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend\main.py", line 2, in <module>
    from details import load_details
ModuleNotFoundError: No module named 'details'
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> & 'C:\Users\madha\AppData\Local\Python\pythoncore-3.14-64\python.exe' 'c:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend\main.py'
Traceback (most recent call last):
  File "c:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend\main.py", line 2, in <module>
    from dotenv import load_dotenv
ModuleNotFoundError: No module named 'dotenv'
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> python -m pip install python-dotenv
Requirement already satisfied: python-dotenv in c:\krishnaanakonda\lib\site-packages (1.1.0)
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> /c:/Users/madha/OneDrive/Desktop/Narasimha_Jampana/atoz/py-backend/.venv/Scripts/python.exe -m python -m pip install python-dotenv
/c:/Users/madha/OneDrive/Desktop/Narasimha_Jampana/atoz/py-backend/.venv
/Scripts/python.exe : The term '/c:/Users/madha/OneDrive/Desktop/Narasim
ha_Jampana/atoz/py-backend/.venv/Scripts/python.exe' is not recognized 
as the name of a cmdlet, function, script file, or operable program. 
Check the spelling of the name, or if a path was included, verify that 
the path is correct and try again.
At line:1 char:1
+ /c:/Users/madha/OneDrive/Desktop/Narasimha_Jampana/atoz/py-backend/.v 
...
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (/c:/Users/madha...ipts/p 
   ython.exe:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException
 
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> & "C:\Users\madha\AppData\Local\Python\pythoncore-3.14-64\python.exe" -m pip install python-dotenv
Collecting python-dotenv
  Using cached python_dotenv-1.2.4-py3-none-any.whl.metadata (29 kB)
Using cached python_dotenv-1.2.4-py3-none-any.whl (23 kB)
Installing collected packages: python-dotenv
  WARNING: The script dotenv.exe is installed in 'C:\Users\madha\AppData\Local\Python\pythoncore-3.14-64\Scripts' which is not on PATH.
  Consider adding this directory to PATH or, if you prefer to suppress this warning, use --no-warn-script-location.
Successfully installed python-dotenv-1.2.4

[notice] A new release of pip is available: 25.3 -> 26.3.1
[notice] To update, run: C:\Users\madha\AppData\Local\Python\pythoncore-3.14-64\python.exe -m pip install --upgrade pip
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> & "C:\Users\madha\AppData\Local\Python\pythoncore-3.14-64\python.exe" -m pip show python-dotenv
Name: python-dotenv
Version: 1.2.4
Summary: Read key-value pairs from a .env file and set them as environment variables
Home-page: 
Author: 
Author-email: Saurabh Kumar <me+github@saurabh-kumar.com>
License: BSD-3-Clause
Location: C:\Users\madha\AppData\Local\Python\pythoncore-3.14-64\Lib\site-packages
Requires: 
Required-by: 
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> python main.py
localhost
3306
student_management
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> python main.py
localhost
3306
student_management
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> python main.py
localhost
3306

student_management
PS C:\Users\madha\OneDrive\Desktop\Narasimha_Jampana\atoz\py-backend> 