// lib/aws/sns.ts
// SERVER-ONLY
import { PublishCommand } from "@aws-sdk/client-sns";
import { snsClient, isMockMode } from "./config";

export async function sendReceiptSms(params: {
  phoneNumber: string;
  guestName: string;
  amount: number;
  receiptId: string;
  s3ReceiptUrl?: string | null;
  groomName: string;
  brideName: string;
}): Promise<void> {
  if (isMockMode()) {
    console.log("[SNS Mock] Would send SMS to", params.phoneNumber);
    return;
  }

  let phone = params.phoneNumber.replace(/\D/g, "");
  if (phone.length === 10) phone = `+91${phone}`;
  else if (!phone.startsWith("+")) phone = `+${phone}`;

  const receiptLink = params.s3ReceiptUrl
    ? `\nView receipt: ${params.s3ReceiptUrl}`
    : "";

  const message =
    `Thank you ${params.guestName}! Your payment of \u20b9${params.amount} for Digital Moi has been recorded.` +
    `\nReceipt ID: ${params.receiptId}` +
    `\nEvent: ${params.groomName} & ${params.brideName} Wedding` +
    receiptLink;

  try {
    await snsClient.send(
      new PublishCommand({
        Message: message,
        PhoneNumber: phone,
      })
    );
    console.log("[SNS] SMS sent to", phone);
  } catch (err) {
    console.error("[SNS] SMS failed:", err);
  }
}
