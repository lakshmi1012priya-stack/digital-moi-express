// app/api/upload-receipt/route.ts
import { NextRequest, NextResponse } from "next/server";
import { uploadReceiptToS3 } from "@/lib/aws/s3";

export async function POST(req: NextRequest) {
  try {
    const { base64Image, receiptId, eventId } = (await req.json()) as {
      base64Image: string;
      receiptId: string;
      eventId: string;
    };

    if (!base64Image || !receiptId || !eventId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    const s3Url = await uploadReceiptToS3(buffer, receiptId, eventId);

    return NextResponse.json({
      success: true,
      s3Url: s3Url ?? null,
      message: s3Url ? "Uploaded to S3" : "Mock mode — no S3 upload",
    });
  } catch (err) {
    console.error("[/api/upload-receipt]", err);
    return NextResponse.json(
      { error: "Upload failed", s3Url: null },
      { status: 500 }
    );
  }
}
