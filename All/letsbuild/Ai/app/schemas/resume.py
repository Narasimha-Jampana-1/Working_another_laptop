"""Resume upload and structured profile schemas."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class SkillItem(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    source_page: int = Field(default=1, ge=1, le=10)
    evidence: str = Field(default="", max_length=300)


class ProjectItem(BaseModel):
    name: str = Field(..., min_length=1, max_length=160)
    technologies: List[str] = Field(default_factory=list)
    summary: str = Field(default="", max_length=500)
    source_page: int = Field(default=1, ge=1, le=10)


class EducationItem(BaseModel):
    qualification: str = Field(..., min_length=1, max_length=160)
    field: str = Field(default="", max_length=160)
    institution: str = Field(default="", max_length=160)
    source_page: int = Field(default=1, ge=1, le=10)


class ExperienceItem(BaseModel):
    role: str = Field(..., min_length=1, max_length=160)
    organization: str = Field(default="", max_length=160)
    summary: str = Field(default="", max_length=500)
    source_page: int = Field(default=1, ge=1, le=10)


class CertificationItem(BaseModel):
    name: str = Field(..., min_length=1, max_length=160)
    issuer: str = Field(default="", max_length=160)
    source_page: int = Field(default=1, ge=1, le=10)


class ResumeProfile(BaseModel):
    skills: List[SkillItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    education: List[EducationItem] = Field(default_factory=list)
    experience: List[ExperienceItem] = Field(default_factory=list)
    certifications: List[CertificationItem] = Field(default_factory=list)
    unknown_fields: List[str] = Field(default_factory=list)


class ResumeUploadResponse(BaseModel):
    resume_id: str
    session_id: str
    status: str
    page_count: int
    profile: Optional[ResumeProfile] = None


class ProfileResponse(BaseModel):
    session_id: str
    resume_id: str
    status: str
    confirmed: bool
    confirmed_at: Optional[datetime] = None
    profile: ResumeProfile
