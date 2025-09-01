from fastapi import Request, HTTPException

API_KEY = "your-secret-api-key"    # swap this for a real value (env var, secrets manager)

async def verify_api_key(request: Request):
    api_key = request.headers.get("x-api-key")
    if api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Unauthorized")
