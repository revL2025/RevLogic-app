import os
from dotenv import load_dotenv

load_dotenv()

USE_S3 = os.getenv("USE_S3", "false").lower() == "true"
AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
BUCKET_NAME = os.getenv("BUCKET_NAME")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

REDSHIFT_CONFIG = {
    "host": os.getenv("REDSHIFT_HOST"),
    "database": os.getenv("REDSHIFT_DB"),
    "user": os.getenv("REDSHIFT_USER"),
    "password": os.getenv("REDSHIFT_PASSWORD")
}
