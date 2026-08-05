export type TransactionKind = "expense" | "income";

export type Transaction = {
  id: string;
  kind: TransactionKind;
  amount: number;
  category: string;
  merchant: string;
  date: string;
  note: string;
  sourceInvoiceId?: string;
  createdAt: string;
  updatedAt: string;
};

export type TransactionDraft = {
  kind: TransactionKind;
  amount: string;
  category: string;
  merchant: string;
  date: string;
  note: string;
  sourceInvoiceId?: string;
};
