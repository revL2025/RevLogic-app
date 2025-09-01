from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from dotenv import load_dotenv
import os
import pandas as pd
import json
from typing import List, Dict, Any
import uuid
from datetime import datetime

load_dotenv()

app = FastAPI(title="RevLogic API", version="1.0.0")

# Create directories for storing files
LOCAL_DIR = "data"
TMP_DIR = os.path.join(LOCAL_DIR, "tmp")
PROCESSED_DIR = os.path.join(LOCAL_DIR, "processed")

for directory in [LOCAL_DIR, TMP_DIR, PROCESSED_DIR]:
    os.makedirs(directory, exist_ok=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5175", "http://127.0.0.1:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def calculate_commissions(df: pd.DataFrame) -> pd.DataFrame:
    """
    Calculate commissions based on sales data.
    Expected columns: rep_id, name, sales, commission_rate
    """
    # Ensure required columns exist
    required_columns = ['rep_id', 'name', 'sales', 'commission_rate']
    missing_columns = [col for col in required_columns if col not in df.columns]
    
    if missing_columns:
        raise ValueError(f"Missing required columns: {missing_columns}")
    
    # Calculate commission
    df['commission'] = df['sales'] * df['commission_rate']
    
    # Add performance tier based on sales
    def get_performance_tier(sales):
        if sales >= 20000:
            return "Elite"
        elif sales >= 15000:
            return "High Performer"
        elif sales >= 10000:
            return "Standard"
        else:
            return "Developing"
    
    df['performance_tier'] = df['sales'].apply(get_performance_tier)
    
    # Calculate commission percentage of sales
    df['commission_percentage'] = (df['commission_rate'] * 100).round(2)
    
    return df

@app.get("/")
async def root():
    return {"message": "RevLogic API is running"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload and process CSV file"""
    try:
        # Validate file type
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="Only CSV files are allowed")
        
        # Read file contents
        contents = await file.read()
        
        # Generate unique filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        original_filename = file.filename
        unique_id = str(uuid.uuid4())[:8]
        raw_filename = f"raw_{timestamp}_{unique_id}_{original_filename}"
        processed_filename = f"processed_{timestamp}_{unique_id}_{original_filename}"
        
        # Save raw file
        raw_filepath = os.path.join(TMP_DIR, raw_filename)
        with open(raw_filepath, "wb") as f:
            f.write(contents)
        
        # Process the CSV
        try:
            df = pd.read_csv(raw_filepath)
            
            # Clean column names (remove whitespace)
            df.columns = df.columns.str.strip()
            
            # Validate and calculate commissions
            processed_df = calculate_commissions(df)
            
            # Save processed file
            processed_filepath = os.path.join(PROCESSED_DIR, processed_filename)
            processed_df.to_csv(processed_filepath, index=False)
            
            # Prepare response data
            data = processed_df.to_dict('records')
            
            # Calculate summary statistics
            summary = {
                "total_reps": len(processed_df),
                "total_sales": float(processed_df['sales'].sum()),
                "total_commission": float(processed_df['commission'].sum()),
                "avg_commission_rate": float(processed_df['commission_rate'].mean()),
                "top_performer": processed_df.loc[processed_df['sales'].idxmax(), 'name'],
                "performance_tiers": processed_df['performance_tier'].value_counts().to_dict()
            }
            
            return {
                "message": "File processed successfully",
                "filename": processed_filename,
                "raw_filename": raw_filename,
                "data": data,
                "summary": summary,
                "processed_at": datetime.now().isoformat()
            }
            
        except ValueError as e:
            raise HTTPException(status_code=400, detail=f"Data processing error: {str(e)}")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.get("/download/{filename}")
async def download_file(filename: str):
    """Download processed CSV file"""
    try:
        filepath = os.path.join(PROCESSED_DIR, filename)
        
        if not os.path.exists(filepath):
            raise HTTPException(status_code=404, detail="File not found")
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type='text/csv'
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Download failed: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)