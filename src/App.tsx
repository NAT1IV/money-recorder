import { CalendarDays, Download, Pencil, Plus, ReceiptText, RefreshCw, Trash2, Upload } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { mockInvoiceProvider } from "./invoice/mockInvoiceProvider";
import type { InvoiceRecord } from "./invoice/types";
import { useTransactions } from "./transactions/useTransactions";
import type { Transaction, TransactionDraft, TransactionKind } from "./transactions/types";

const categories = ["餐飲", "交通", "購物", "生活", "娛樂", "收入", "其他"];

const emptyDraft = (): TransactionDraft => ({
  kind: "expense",
  amount: "",
  category: "餐飲",
  merchant: "",
  date: new Date().toISOString().slice(0, 10),
  note: ""
});

function currency(value: number) {
  return `NT$ ${value.toLocaleString("zh-TW")}`;
}

function invoiceToDraft(invoice: InvoiceRecord): TransactionDraft {
  return {
    kind: "expense",
    amount: String(invoice.amount),
    category: "生活",
    merchant: invoice.vendor,
    date: invoice.date,
    note: `載具匯入：${invoice.id}`,
    sourceInvoiceId: invoice.id
  };
}

export function App() {
  const { transactions, status, addTransaction, updateTransaction, deleteTransaction, replaceTransactions } =
    useTransactions();
  const [draft, setDraft] = useState<TransactionDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState("尚未同步載具資料");

  const sortedTransactions = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [transactions]
  );

  const monthKey = draft.date.slice(0, 7);
  const monthTransactions = sortedTransactions.filter((transaction) => transaction.date.startsWith(monthKey));
  const expenseTotal = monthTransactions
    .filter((transaction) => transaction.kind === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const incomeTotal = monthTransactions
    .filter((transaction) => transaction.kind === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const categoryTotals = categories
    .map((category) => ({
      category,
      total: monthTransactions
        .filter((transaction) => transaction.kind === "expense" && transaction.category === category)
        .reduce((sum, transaction) => sum + transaction.amount, 0)
    }))
    .filter((item) => item.total > 0);

  function resetForm() {
    setDraft(emptyDraft());
    setEditingId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editingId) {
      await updateTransaction(editingId, draft);
    } else {
      await addTransaction(draft);
    }

    resetForm();
  }

  function handleEdit(transaction: Transaction) {
    setEditingId(transaction.id);
    setDraft({
      kind: transaction.kind,
      amount: String(transaction.amount),
      category: transaction.category,
      merchant: transaction.merchant,
      date: transaction.date,
      note: transaction.note,
      sourceInvoiceId: transaction.sourceInvoiceId
    });
  }

  async function importInvoices() {
    const invoices = await mockInvoiceProvider.sync();
    const existingInvoiceIds = new Set(transactions.map((transaction) => transaction.sourceInvoiceId).filter(Boolean));
    const imported = invoices.filter((invoice) => !existingInvoiceIds.has(invoice.id));

    for (const invoice of imported) {
      await addTransaction(invoiceToDraft(invoice));
    }

    setSyncMessage(imported.length === 0 ? "沒有新的 mock 載具紀錄" : `已匯入 ${imported.length} 筆 mock 載具紀錄`);
  }

  function exportData() {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), transactions }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "money-recorder-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importData(file: File | undefined) {
    if (!file) return;
    const text = await file.text();
    const parsed = JSON.parse(text) as { transactions?: Transaction[] };
    await replaceTransactions(parsed.transactions ?? []);
  }

  return (
    <main className="app-shell">
      <section className="top-band" aria-labelledby="app-title">
        <div>
          <p className="eyebrow">個人記帳 PWA</p>
          <h1 id="app-title">Money Recorder</h1>
        </div>
        <div className="status-pill">{status === "ready" ? "離線可用" : "載入中"}</div>
      </section>

      <section className="metrics-grid" aria-label="月統計">
        <article>
          <span>{monthKey} 支出</span>
          <strong>{currency(expenseTotal)}</strong>
        </article>
        <article>
          <span>{monthKey} 收入</span>
          <strong>{currency(incomeTotal)}</strong>
        </article>
        <article>
          <span>結餘</span>
          <strong>{currency(incomeTotal - expenseTotal)}</strong>
        </article>
      </section>

      <form className="entry-form" onSubmit={handleSubmit} aria-label="記帳表單">
        <div className="segmented" aria-label="交易類型">
          {(["expense", "income"] satisfies TransactionKind[]).map((kind) => (
            <button
              aria-pressed={draft.kind === kind}
              className={draft.kind === kind ? "active" : ""}
              key={kind}
              onClick={() => setDraft((current) => ({ ...current, kind }))}
              type="button"
            >
              {kind === "expense" ? "支出" : "收入"}
            </button>
          ))}
        </div>

        <label>
          金額
          <input
            inputMode="decimal"
            min="0"
            onChange={(event) => setDraft((current) => ({ ...current, amount: event.target.value }))}
            placeholder="0"
            required
            type="number"
            value={draft.amount}
          />
        </label>

        <div className="form-row">
          <label>
            日期
            <input
              onChange={(event) => setDraft((current) => ({ ...current, date: event.target.value }))}
              required
              type="date"
              value={draft.date}
            />
          </label>
          <label>
            分類
            <select
              onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
              value={draft.category}
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
        </div>

        <label>
          商家
          <input
            onChange={(event) => setDraft((current) => ({ ...current, merchant: event.target.value }))}
            placeholder="例如：便利商店"
            required
            value={draft.merchant}
          />
        </label>

        <label>
          備註
          <textarea
            onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
            placeholder="選填"
            rows={2}
            value={draft.note}
          />
        </label>

        <div className="button-row">
          <button className="primary-button" type="submit">
            {editingId ? <Pencil aria-hidden="true" /> : <Plus aria-hidden="true" />}
            {editingId ? "更新" : "新增"}
          </button>
          {editingId ? (
            <button className="ghost-button" onClick={resetForm} type="button">
              取消
            </button>
          ) : null}
        </div>
      </form>

      <section className="action-panel" aria-labelledby="invoice-sync-title">
        <div className="section-title">
          <ReceiptText aria-hidden="true" />
          <h2 id="invoice-sync-title">載具同步</h2>
        </div>
        <p>{syncMessage}</p>
        <button className="secondary-button" onClick={importInvoices} type="button">
          <RefreshCw aria-hidden="true" />
          匯入 mock 載具
        </button>
      </section>

      <section className="action-panel" aria-labelledby="backup-title">
        <div className="section-title">
          <Download aria-hidden="true" />
          <h2 id="backup-title">備份</h2>
        </div>
        <div className="button-row">
          <button className="secondary-button" onClick={exportData} type="button">
            <Download aria-hidden="true" />
            匯出 JSON
          </button>
          <label className="file-button">
            <Upload aria-hidden="true" />
            匯入 JSON
            <input accept="application/json" onChange={(event) => importData(event.target.files?.[0])} type="file" />
          </label>
        </div>
      </section>

      <section className="list-panel" aria-labelledby="category-title">
        <div className="section-title">
          <CalendarDays aria-hidden="true" />
          <h2 id="category-title">分類統計</h2>
        </div>
        {categoryTotals.length === 0 ? (
          <p className="empty-text">這個月份尚無支出。</p>
        ) : (
          <div className="category-list">
            {categoryTotals.map((item) => (
              <div key={item.category}>
                <span>{item.category}</span>
                <strong>{currency(item.total)}</strong>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="list-panel" aria-labelledby="transaction-title">
        <div className="section-title">
          <ReceiptText aria-hidden="true" />
          <h2 id="transaction-title">交易紀錄</h2>
        </div>
        {sortedTransactions.length === 0 ? (
          <p className="empty-text">還沒有交易，先新增一筆。</p>
        ) : (
          <div className="transaction-list">
            {sortedTransactions.map((transaction) => (
              <article className="transaction-item" key={transaction.id}>
                <div>
                  <strong>{transaction.merchant}</strong>
                  <span>
                    {transaction.date} · {transaction.category}
                    {transaction.sourceInvoiceId ? " · 載具" : ""}
                  </span>
                  {transaction.note ? <small>{transaction.note}</small> : null}
                </div>
                <div className="transaction-actions">
                  <b className={transaction.kind}>{transaction.kind === "expense" ? "-" : "+"}{currency(transaction.amount)}</b>
                  <button aria-label={`編輯 ${transaction.merchant}`} onClick={() => handleEdit(transaction)} type="button">
                    <Pencil aria-hidden="true" />
                  </button>
                  <button aria-label={`刪除 ${transaction.merchant}`} onClick={() => deleteTransaction(transaction.id)} type="button">
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
