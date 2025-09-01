import boto3
import os

s3 = boto3.client(
    "s3",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION"),
)

BUCKET = os.getenv("AWS_S3_BUCKET")


def upload_to_s3(key: str, content: bytes):
    s3.put_object(Bucket=BUCKET, Key=key, Body=content)


def download_from_s3(key: str) -> bytes:
    response = s3.get_object(Bucket=BUCKET, Key=key)
    return response["Body"].read()
