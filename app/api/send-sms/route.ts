// app/api/send-sms/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendReceiptSms } from "@/lib/aws/sns";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      phoneNumber: string;
      guestName: string;
      amount: number;
      receiptId: string;
      s3ReceiptUrl?: string;
      groomName: string;
      brideName: string;
    };

    if (!body.phoneNumber || !body.guestName || !body.amount || !body.receiptId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await sendReceiptSms(body);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[/api/send-sms]", err);
    return NextResponse.json({ success: false, error: "SMS delivery failed" });
  }
}
