from fastapi import APIRouter

router = APIRouter()

@router.get("/calculate")
async def calculate():
    return {"status": "calculate endpoint not yet implemented"}
