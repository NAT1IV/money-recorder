import { useEffect, useState } from "react";
import {
  deleteStoredTransaction,
  getTransactions,
  putTransaction,
  replaceStoredTransactions
} from "./storage";
import type { Transaction, TransactionDraft } from "./types";

function toTransaction(draft: TransactionDraft, existing?: Transaction): Transaction {
  const now = new Date().toISOString();
  const amount = Number(draft.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }

  return {
    id: existing?.id ?? crypto.randomUUID(),
    kind: draft.kind,
    amount,
    category: draft.category,
    merchant: draft.merchant.trim(),
    date: draft.date,
    note: draft.note.trim(),
    sourceInvoiceId: draft.sourceInvoiceId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now
  };
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<"loading" | "ready">("loading");

  useEffect(() => {
    let active = true;

    getTransactions()
      .then((stored) => {
        if (active) setTransactions(stored);
      })
      .finally(() => {
        if (active) setStatus("ready");
      });

    return () => {
      active = false;
    };
  }, []);

  async function addTransaction(draft: TransactionDraft) {
    const transaction = toTransaction(draft);
    await putTransaction(transaction);
    setTransactions((current) => [...current, transaction]);
  }

  async function updateTransaction(id: string, draft: TransactionDraft) {
    const existing = transactions.find((transaction) => transaction.id === id);
    if (!existing) return;

    const transaction = toTransaction(draft, existing);
    await putTransaction(transaction);
    setTransactions((current) => current.map((item) => (item.id === id ? transaction : item)));
  }

  async function deleteTransaction(id: string) {
    await deleteStoredTransaction(id);
    setTransactions((current) => current.filter((transaction) => transaction.id !== id));
  }

  async function replaceTransactions(nextTransactions: Transaction[]) {
    await replaceStoredTransactions(nextTransactions);
    setTransactions(nextTransactions);
  }

  return {
    transactions,
    status,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    replaceTransactions
  };
}
