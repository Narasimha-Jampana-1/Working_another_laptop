from pydantic import (
    BaseModel, Field,
    EmailStr, ConfigDict
)


# 1. STUDENT INPUT

class StudentCreate(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    id: int = Field(gt=0, le=9223372036854775807)

    name: str = Field(min_length=1, max_length=100)

    age: int = Field(ge=1, le=120)

    department: str = Field(
        min_length=1,
        max_length=50
    )

    email: EmailStr = Field(max_length=255)


# 2. STUDENT RESPONSE

class StudentResponse(StudentCreate):

    model_config = ConfigDict(from_attributes=True)


# 3. LOGIN INPUT

class LoginRequest(BaseModel):

    email: EmailStr = Field(max_length=255)

    password: str = Field(
        min_length=1,
        max_length=128
    )


# 4. USER RESPONSE

class UserResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int

    email: str

    role: str

    student_id: int | None = None


# 5. LOGIN RESPONSE

class LoginResponse(BaseModel):

    access_token: str

    token_type: str = "bearer"

    user: UserResponse