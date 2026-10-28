export interface Event {
  id: string;
  groomName: string;
  brideName: string;
  eventDate: string;
  venue: string;
  upiId: string;
  createdAt: Date;
}

export type PaymentMethod = "UPI" | "CASH" | "CARD";
export type PaymentStatus = "SUCCESS" | "PENDING";
export type Recipient = "GROOM" | "BRIDE" | "BOTH";

export interface MoiTransaction {
  id: string;
  eventId: string;
  guestName: string;
  guestAddress: string;
  phoneNumber?: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  timestamp: Date;
  recipient: Recipient;
}

export interface PaymentFormData {
  guestName: string;
  guestAddress: string;
  phoneNumber: string;
  amount: string;
  recipient: Recipient;
  paymentMethod: PaymentMethod;
}

export interface FormErrors {
  guestName?: string;
  guestAddress?: string;
  phoneNumber?: string;
  amount?: string;
}
