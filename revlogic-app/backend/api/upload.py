from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
import csv
import io
import os
from dotenv import load_dotenv

router = APIRouter()
load_dotenv()

USE_S3 = os.getenv("USE_S3", "False") == "True"
LOCAL_DIR = "data/tmp"
os.makedirs(LOCAL_DIR, exist_ok=True)

if USE_S3:
    from core.s3_utils import upload_to_s3

@router.post("/upload")
async def upload(file: UploadFile = File(...)):
    contents = await file.read()
    decoded = contents.decode("utf-8")
    reader = csv.DictReader(io.StringIO(decoded))

    results = []
    processed_csv = io.StringIO()
    writer = csv.DictWriter(processed_csv, fieldnames=["rep_id", "name", "sales", "commission_rate", "commission"])
    writer.writeheader()

    for row in reader:
        try:
            sales = float(row["sales"])
            rate = float(row["commission_rate"])
            commission = sales * rate
            result = {
                "rep_id": row["rep_id"],
                "name": row["name"],
                "sales": sales,
                "commission_rate": rate,
                "commission": commission,
            }
            results.append(result)
            writer.writerow(result)
        except Exception as e:
            return {"error": f"Invalid row: {row}", "detail": str(e)}

    processed_csv.seek(0)
    processed_bytes = processed_csv.read().encode("utf-8")

    filename = f"processed_{file.filename}"
    if USE_S3:
        upload_to_s3(filename, processed_bytes)
    else:
        with open(os.path.join(LOCAL_DIR, filename), "wb") as f:
            f.write(processed_bytes)

    return {"data": results, "filename": filename}
