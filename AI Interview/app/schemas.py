from pydantic import BaseModel, Field
from typing import Optional


class CreateSession(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    target_role: str = Field(min_length=2, max_length=120)


class ConfirmProfile(BaseModel):
    skills: list[dict] = []
    projects: list[dict] = []
    education: list[dict] = []
    experience: list[dict] = []
    certifications: list[dict] = []
    unknown_fields: list[str] = []


class StartInterview(BaseModel):
    mode: str = "text"


class SubmitAnswer(BaseModel):
    question_id: str
    client_turn_id: str
    answer: str = Field(max_length=4000, default="")
    skipped: bool = False
