from typing import Literal

from pydantic import BaseModel, Field


class Turn(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[Turn] = []
    context: str | None = Field(default=None, max_length=1500)


class ChatResponse(BaseModel):
    reply: str


class DoctorRequest(BaseModel):
    """Photo is sent already resized and JPEG-compressed by the browser (about 100-250 KB)."""
    image_base64: str = Field(min_length=100, max_length=2_800_000)
    mime_type: Literal["image/jpeg", "image/png", "image/webp"] = "image/jpeg"
    crop: str | None = Field(default=None, max_length=40)
    notes: str | None = Field(default=None, max_length=300)
    context: str | None = Field(default=None, max_length=600)
