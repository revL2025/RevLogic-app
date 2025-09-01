from fastapi import APIRouter

router = APIRouter()

@router.get("/history")
async def history():
    return {"status": "history endpoint not yet implemented"}
