import boto3
from botocore.exceptions import NoCredentialsError

s3 = boto3.client("s3")
BUCKET_NAME = "your-s3-bucket-name"  # replace with your bucket

def upload_to_s3(file_bytes: bytes, filename: str) -> str:
    """
    Uploads raw bytes to S3 under the given filename.
    Returns the S3 URI (e.g. s3://bucket/filename).
    """
    try:
        s3.put_object(Bucket=BUCKET_NAME, Key=filename, Body=file_bytes)
        return f"s3://{BUCKET_NAME}/{filename}"
    except NoCredentialsError:
        raise RuntimeError("S3 credentials not configured.")
