import type { InvoiceProvider } from "./types";

export const mockInvoiceProvider: InvoiceProvider = {
  preview() {
    return [
      {
        id: "mock-2026-08-01-001",
        source: "mock",
        vendor: "便利商店",
        amount: 118,
        date: "2026-08-01",
        carrierType: "mobile-barcode"
      },
      {
        id: "mock-2026-08-03-001",
        source: "mock",
        vendor: "超市",
        amount: 642,
        date: "2026-08-03",
        carrierType: "mobile-barcode"
      }
    ];
  },
  async sync() {
    return this.preview();
  }
};
