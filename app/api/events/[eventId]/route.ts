// app/api/events/[eventId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { isMockMode, docClient } from "@/lib/aws/config";
import { MOCK_EVENT } from "@/lib/mockData";
import { GetCommand } from "@aws-sdk/lib-dynamodb";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;

    if (isMockMode()) {
      return NextResponse.json(MOCK_EVENT);
    }

    const result = await docClient.send(
      new GetCommand({
        TableName: process.env.DYNAMODB_EVENTS_TABLE ?? "dme-events",
        Key: { id: eventId },
      })
    );

    if (!result.Item) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json(result.Item);
  } catch (err) {
    console.error("[/api/events GET]", err);
    return NextResponse.json(MOCK_EVENT);
  }
}
