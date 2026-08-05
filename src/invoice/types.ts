export type InvoiceRecord = {
  id: string;
  source: "mock" | "einvoice";
  vendor: string;
  amount: number;
  date: string;
  carrierType: "mobile-barcode" | "member-carrier" | "unknown";
};

export type InvoiceProvider = {
  preview(): InvoiceRecord[];
  sync(): Promise<InvoiceRecord[]>;
};
