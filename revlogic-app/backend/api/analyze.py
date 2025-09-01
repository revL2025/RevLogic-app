from fastapi import APIRouter, UploadFile, File
import csv
import io
import openai
import os
from dotenv import load_dotenv

router = APIRouter()
load_dotenv()

openai.api_key = os.getenv("OPENAI_API_KEY")

@router.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    contents = await file.read()
    decoded = contents.decode("utf-8")
    reader = csv.DictReader(io.StringIO(decoded))

    rows = list(reader)
    if not rows:
        return {"error": "Empty CSV"}

    prompt = (
        "You are a financial data analyst. Given this sales rep data, explain how commissions are calculated:\n\n"
        f"{rows[:3]}\n\n"
        "Explain the logic in simple terms."
    )

    try:
        response = openai.ChatCompletion.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
        )
        explanation = response["choices"][0]["message"]["content"]
    except Exception as e:
        explanation = f"Error calling OpenAI: {e}"

    return {"sample_data": rows[:3], "explanation": explanation}
