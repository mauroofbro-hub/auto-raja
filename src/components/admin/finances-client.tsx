"use client";

import React, { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import type { ExpenseCategory } from "@/types/database";

interface ExpenseRow {
  id: string;
  expense_date: string;
  category: ExpenseCategory;
  amount: number;
  notes: string | null;
}

export function FinancesClient({
  todayIST,
  monthEarnings,
  monthCash,
  monthUpi,
  monthExpenses,
  initialExpenses,
}: {
  todayIST: string;
  monthEarnings: number;
  monthCash: number;
  monthUpi: number;
  monthExpenses: number;
  initialExpenses: ExpenseRow[];
}) {
  const [expenses, setExpenses] = useState<ExpenseRow[]>(initialExpenses);
  const [expenseDate, setExpenseDate] = useState(todayIST);
  const [category, setCategory] = useState<ExpenseCategory>("fuel");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const totalExp = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const operatingSurplus = monthEarnings - totalExp;

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_expense",
          expenseDate,
          category,
          amount: Number(amount),
          notes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.expense) {
        setExpenses((prev) => [data.expense, ...prev]);
        setAmount("");
        setNotes("");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (expenseId: string) => {
    const res = await fetch("/api/admin/business", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_expense", expenseId }),
    });
    if (res.ok) {
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs text-[#667085]">This Month Earnings</div>
          <div className="mt-1 text-2xl font-bold text-[#171717]">
            {formatINR(monthEarnings)}
          </div>
          <div className="mt-1 text-[11px] text-[#667085]">
            Cash: {formatINR(monthCash)} · UPI: {formatINR(monthUpi)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="text-xs text-[#667085]">This Month Expenses</div>
          <div className="mt-1 text-2xl font-bold text-[#171717]">
            {formatINR(totalExp || monthExpenses)}
          </div>
        </div>
        <div className="col-span-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
          <div className="text-xs font-medium text-[#15803D]">
            Recorded Operating Surplus (Earnings − Recorded Expenses)
          </div>
          <div className="mt-1 text-2xl font-bold text-[#15803D]">
            {formatINR(operatingSurplus)}
          </div>
        </div>
      </div>

      {/* Add Expense Form */}
      <form
        onSubmit={handleAddExpense}
        className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-[#171717]">Record Expense</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          >
            <option value="fuel">Fuel</option>
            <option value="maintenance">Vehicle Maintenance</option>
            <option value="parking">Parking</option>
            <option value="other">Other Business Expense</option>
          </select>
          <input
            type="number"
            required
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (₹) *"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm font-semibold"
          />
          <input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
        </div>
        <Button type="submit" variant="brand" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>Add Expense</span>
        </Button>
      </form>

      {/* Expenses List */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] px-5 py-3.5 text-sm font-bold">
          This Month&apos;s Expenses
        </div>
        {expenses.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#667085]">
            No expenses recorded this month.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {expenses.map((exp) => (
              <div key={exp.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div>
                  <div className="font-semibold capitalize text-[#171717]">
                    {exp.category}
                  </div>
                  <div className="text-xs text-[#667085]">
                    {exp.expense_date}
                    {exp.notes ? ` · ${exp.notes}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#171717]">
                    {formatINR(exp.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(exp.id)}
                    aria-label="Delete expense"
                    className="text-[#667085] hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
