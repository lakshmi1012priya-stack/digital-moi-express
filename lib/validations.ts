import { PaymentFormData, FormErrors } from "@/types";

export function validatePaymentForm(data: PaymentFormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.guestName.trim() || data.guestName.trim().length < 2) {
    errors.guestName = "Guest name must be at least 2 characters.";
  }
  if (!data.guestAddress.trim() || data.guestAddress.trim().length < 2) {
    errors.guestAddress = "Address must be at least 2 characters.";
  }
  if (data.phoneNumber && !/^\d{10}$/.test(data.phoneNumber.trim())) {
    errors.phoneNumber = "Phone number must be exactly 10 digits.";
  }
  const amt = parseFloat(data.amount);
  if (!data.amount || isNaN(amt) || amt <= 0) {
    errors.amount = "Amount must be greater than 0.";
  }

  return errors;
}
