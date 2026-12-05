from fastapi import APIRouter

from app.schemas.chat import ChatRequest, ChatResponse
from app.services import gemini_service

router = APIRouter(prefix="/api", tags=["assistant"])


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    reply = await gemini_service.ask(req.message, [t.model_dump() for t in req.history], req.context)
    return ChatResponse(reply=reply)
