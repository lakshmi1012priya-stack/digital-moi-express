// lib/aws/s3.ts
// SERVER-ONLY
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, S3_BUCKET, isMockMode } from "./config";

export async function uploadReceiptToS3(
  buffer: Buffer,
  receiptId: string,
  eventId: string
): Promise<string | null> {
  if (isMockMode()) return null;
  const key = `receipts/${eventId}/${receiptId}-${Date.now()}.png`;
  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: "image/png",
      })
    );
    const region = process.env.AWS_REGION ?? "ap-south-1";
    return `https://${S3_BUCKET}.s3.${region}.amazonaws.com/${key}`;
  } catch (err) {
    console.error("[S3] Upload failed:", err);
    return null;
  }
}

export async function getReceiptUploadUrl(
  receiptId: string,
  eventId: string
): Promise<{ uploadUrl: string; publicUrl: string } | null> {
  if (isMockMode()) return null;
  const key = `receipts/${eventId}/${receiptId}-${Date.now()}.png`;
  const region = process.env.AWS_REGION ?? "ap-south-1";
  try {
    const command = new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      ContentType: "image/png",
    });
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });
    const publicUrl = `https://${S3_BUCKET}.s3.${region}.amazonaws.com/${key}`;
    return { uploadUrl, publicUrl };
  } catch (err) {
    console.error("[S3] Pre-sign failed:", err);
    return null;
  }
}
