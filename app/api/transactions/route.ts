// app/api/transactions/route.ts
import { NextRequest, NextResponse } from "next/server";
import { putTransaction, queryTransactions } from "@/lib/aws/dynamodb";
import type { MoiTransaction } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId");
    if (!eventId) {
      return NextResponse.json(
        { error: "eventId required" },
        { status: 400 }
      );
    }
    const transactions = await queryTransactions(eventId);
    return NextResponse.json(transactions);
  } catch (err) {
    console.error("[/api/transactions GET]", err);
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as MoiTransaction & {
      s3ReceiptUrl?: string;
    };

    if (!body.id || !body.eventId || !body.guestName || !body.amount) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await putTransaction(body);
    return NextResponse.json({ success: true, id: body.id });
  } catch (err) {
    console.error("[/api/transactions POST]", err);
    return NextResponse.json(
      { error: "Failed to save transaction" },
      { status: 500 }
    );
  }
}
