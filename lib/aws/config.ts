// lib/aws/config.ts
// Server-only: AWS client singletons. Never import this in client components.
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { SNSClient } from "@aws-sdk/client-sns";

function warnIfMissing(key: string): string {
  const val = process.env[key];
  if (!val || val === "your-access-key-id" || val === "your-secret-access-key") {
    if (process.env.NODE_ENV !== "test") {
      console.warn(`[AWS Config] ${key} not configured — running in demo mode`);
    }
  }
  return val ?? "";
}

const awsConfig = {
  region: process.env.AWS_REGION ?? "ap-south-1",
  credentials: {
    accessKeyId: warnIfMissing("AWS_ACCESS_KEY_ID"),
    secretAccessKey: warnIfMissing("AWS_SECRET_ACCESS_KEY"),
  },
};

// DynamoDB
const ddbRaw = new DynamoDBClient(awsConfig);
export const docClient = DynamoDBDocumentClient.from(ddbRaw, {
  marshallOptions: { removeUndefinedValues: true },
});

// S3
export const s3Client = new S3Client(awsConfig);

// SNS
export const snsClient = new SNSClient(awsConfig);

// Table / bucket names from env
export const TRANSACTIONS_TABLE =
  process.env.DYNAMODB_TABLE_NAME ?? "digital_moi_transactions";

export const EVENTS_TABLE =
  process.env.DYNAMODB_EVENTS_TABLE ?? "dme-events";

export const S3_BUCKET =
  process.env.AWS_S3_BUCKET_NAME ?? "dme-receipts";

/** Returns true when real AWS credentials are not configured */
export function isMockMode(): boolean {
  const key = process.env.AWS_ACCESS_KEY_ID ?? "";
  return !key || key === "your-access-key-id";
}
