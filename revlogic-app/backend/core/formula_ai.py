import openai
from backend.core.config import OPENAI_API_KEY

openai.api_key = OPENAI_API_KEY

def infer_commission_logic(headers, sample_rows):
    prompt = (
        "You are an expert at reading sales data and inferring how commissions are calculated. "
        "Given the following CSV headers and sample rows, guess how the commission is computed.\n\n"
        f"Headers: {headers}\n"
        f"Sample Rows: {sample_rows}\n\n"
        "Return only the formula as a Python expression using the column names."
    )

    response = openai.ChatCompletion.create(
        model="gpt-3.5-turbo",
        messages=[
            {"role": "user", "content": prompt}
        ],
        temperature=0.3,
        max_tokens=100
    )

    return response.choices[0].message.content.strip()
