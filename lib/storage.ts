import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export const BUCKET = "media";

export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true, // Neon uses path-style addressing only
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export async function putObject(key: string, body: Uint8Array, contentType: string) {
  await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType }));
}

export async function getObject(key: string) {
  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  return {
    bytes: await res.Body!.transformToByteArray(),
    contentType: res.ContentType ?? "application/octet-stream",
  };
}
