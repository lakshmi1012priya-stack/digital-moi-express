# AWS Setup Guide — Digital Moi Express

## 1. DynamoDB Tables

### Table: `digital_moi_transactions`
- **Partition Key (PK):** `eventId` (String)
- **Sort Key (SK):** `guestName` (String) — enables fast A-Z alphabetical querying
- Billing mode: On-demand

### Table: `dme-events`
- **Partition Key (PK):** `id` (String)
- Billing mode: On-demand
- Seed with at least one event record:
```json
{
  "id": "wedding-2026-10-28",
  "groomName": "Suresh",
  "brideName": "Priya",
  "eventDate": "2026-10-28",
  "venue": "Raja Mahal, Chennai",
  "upiId": "sureshpriya@upi",
  "createdAt": "2026-10-01T00:00:00Z"
}
```

## 2. S3 Bucket: `dme-receipts`

- Region: `ap-south-1` (Mumbai)
- Public read enabled (or use CloudFront)
- CORS configuration:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedOrigins": ["http://localhost:3000", "https://your-amplify-domain.amplifyapp.com"],
    "ExposeHeaders": []
  }
]
```

## 3. SNS — SMS Delivery

- No topic needed — use direct SMS via `PublishCommand` with `PhoneNumber`
- Phone numbers must be in E.164 format (e.g., `+919876543210` for India)
- **Sandbox note:** New AWS accounts start in SNS sandbox mode. To send SMS to unverified numbers, request production access in the AWS console: SNS → Text messaging (SMS) → Request production access.

## 4. IAM Policy (Minimum Permissions)

Create an IAM user or role with this policy:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:Query",
        "dynamodb:Scan"
      ],
      "Resource": [
        "arn:aws:dynamodb:ap-south-1:*:table/digital_moi_transactions",
        "arn:aws:dynamodb:ap-south-1:*:table/dme-events"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::dme-receipts/*"
    },
    {
      "Effect": "Allow",
      "Action": "sns:Publish",
      "Resource": "*"
    }
  ]
}
```

## 5. AWS Amplify Deployment

1. Push repository to GitHub/CodeCommit
2. In AWS Amplify Console: New App → Host web app → Connect repo
3. Framework: Next.js (auto-detected via `amplify.yml`)
4. Add environment variables in Amplify Console:
   - `AWS_REGION`
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_S3_BUCKET_NAME`
   - `DYNAMODB_TABLE_NAME`
   - `DYNAMODB_EVENTS_TABLE`
   - `NEXT_PUBLIC_ACTIVE_EVENT_ID`
5. On Amplify: use an IAM role instead of access keys for production (attach the policy above to the service role)

## 6. Local Development

```bash
# Copy env template
cp .env.example .env.local
# Fill in real AWS credentials, or leave as-is for mock/demo mode
npm run dev
```

When `AWS_ACCESS_KEY_ID=your-access-key-id`, the app runs in **demo mode**:
- All AWS calls are skipped
- Mock data is returned from `lib/mockData.ts`
- No real AWS resources needed
