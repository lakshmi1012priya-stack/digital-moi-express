// lib/aws/dynamodb.ts
// SERVER-ONLY
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TRANSACTIONS_TABLE, isMockMode } from "./config";
import type { MoiTransaction } from "@/types";
import { mockTransactionStore, MOCK_TRANSACTIONS } from "@/lib/mockData";

// Write a transaction to DynamoDB
export async function putTransaction(
  tx: MoiTransaction & { s3ReceiptUrl?: string }
): Promise<void> {
  if (isMockMode()) {
    mockTransactionStore.push(tx);
    return;
  }
  await docClient.send(
    new PutCommand({
      TableName: TRANSACTIONS_TABLE,
      Item: {
        PK: tx.eventId,
        SK: tx.guestName,
        id: tx.id,
        eventId: tx.eventId,
        receiptId: tx.id,
        guestName: tx.guestName,
        guestAddress: tx.guestAddress,
        phoneNumber: tx.phoneNumber ?? null,
        amount: tx.amount,
        paymentMethod: tx.paymentMethod,
        paymentStatus: tx.paymentStatus,
        recipient: tx.recipient,
        timestamp:
          tx.timestamp instanceof Date
            ? tx.timestamp.toISOString()
            : tx.timestamp,
        s3ReceiptUrl: tx.s3ReceiptUrl ?? null,
      },
    })
  );
}

// Query all transactions for an event (returns A-Z sorted by guestName)
export async function queryTransactions(
  eventId: string
): Promise<MoiTransaction[]> {
  if (isMockMode()) {
    const all = [...MOCK_TRANSACTIONS, ...mockTransactionStore];
    const unique = Array.from(new Map(all.map((t) => [t.id, t])).values());
    return unique.sort((a, b) => a.guestName.localeCompare(b.guestName));
  }
  const result = await docClient.send(
    new QueryCommand({
      TableName: TRANSACTIONS_TABLE,
      KeyConditionExpression: "PK = :eventId",
      ExpressionAttributeValues: { ":eventId": eventId },
      ScanIndexForward: true,
    })
  );
  const items = (result.Items ?? []) as (MoiTransaction & {
    timestamp: string | Date;
  })[];
  return items
    .map((item) => ({
      ...item,
      timestamp: new Date(item.timestamp as string),
    }))
    .sort((a, b) => a.guestName.localeCompare(b.guestName));
}
