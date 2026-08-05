import { CalendarDays, ReceiptText, ShieldCheck, WalletCards } from "lucide-react";
import { mockInvoiceProvider } from "./invoice/mockInvoiceProvider";

const phaseItems = [
  "手機優先 PWA 骨架",
  "本機優先資料層預留",
  "載具同步 mock provider",
  "測試與 CI 基礎"
];

export function App() {
  const invoices = mockInvoiceProvider.preview();
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <main className="app-shell">
      <section className="summary-panel" aria-labelledby="app-title">
        <div className="summary-heading">
          <div>
            <p className="eyebrow">Phase 1</p>
            <h1 id="app-title">Money Recorder</h1>
          </div>
          <WalletCards aria-hidden="true" className="heading-icon" />
        </div>
        <p className="summary-copy">輕量、手機優先、先保留載具同步邊界，正式 API 授權完成前使用 mock 資料驗證流程。</p>
        <div className="metric-row">
          <article>
            <span>Mock 載具筆數</span>
            <strong>{invoices.length}</strong>
          </article>
          <article>
            <span>Mock 金額</span>
            <strong>NT$ {total.toLocaleString("zh-TW")}</strong>
          </article>
        </div>
      </section>

      <section className="tool-grid" aria-label="Foundation checklist">
        {phaseItems.map((item) => (
          <article className="tool-card" key={item}>
            <ShieldCheck aria-hidden="true" />
            <span>{item}</span>
          </article>
        ))}
      </section>

      <section className="invoice-panel" aria-labelledby="invoice-title">
        <div className="section-title">
          <ReceiptText aria-hidden="true" />
          <h2 id="invoice-title">Mock 載具紀錄</h2>
        </div>
        <div className="invoice-list">
          {invoices.map((invoice) => (
            <article className="invoice-item" key={invoice.id}>
              <div>
                <strong>{invoice.vendor}</strong>
                <span>
                  <CalendarDays aria-hidden="true" />
                  {invoice.date}
                </span>
              </div>
              <b>NT$ {invoice.amount.toLocaleString("zh-TW")}</b>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
