"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Save, X } from "lucide-react";
import type { Deal } from "@/types";
import type { UpdateDealInput } from "@/lib/deals-store";

type FormData = {
  title: string;
  description: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  sellerEmail: string;
  amount: string;
  currency: "NGN" | "USD";
  deliveryDate: string;
  terms: string;
  status: Deal["status"];
};

type FormErrors = Partial<Record<keyof FormData, string>>;

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validate(form: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!form.title.trim()) errors.title = "Deal title is required.";
  if (!form.description.trim()) errors.description = "Deal description is required.";
  if (!form.buyerName.trim()) errors.buyerName = "Buyer name is required.";
  if (!form.buyerEmail.trim()) errors.buyerEmail = "Buyer email is required.";
  else if (!isValidEmail(form.buyerEmail)) errors.buyerEmail = "Enter a valid buyer email address.";
  if (!form.sellerName.trim()) errors.sellerName = "Seller name is required.";
  if (!form.sellerEmail.trim()) errors.sellerEmail = "Seller email is required.";
  else if (!isValidEmail(form.sellerEmail)) errors.sellerEmail = "Enter a valid seller email address.";
  if (!form.amount.trim()) errors.amount = "Deal amount is required.";
  else if (Number.isNaN(Number(form.amount)) || Number(form.amount) <= 0) errors.amount = "Enter a valid amount greater than 0.";
  if (!form.deliveryDate) errors.deliveryDate = "Expected delivery date is required.";
  else if (Number.isNaN(new Date(form.deliveryDate + "T00:00:00Z").getTime())) errors.deliveryDate = "Enter a valid delivery date.";
  if (!form.terms.trim()) errors.terms = "Deal terms and conditions are required.";
  return errors;
}

function inputClass(hasError?: string) {
  return `w-full rounded-xl border bg-surface-muted px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-500/50 focus:border-red-400/60 focus:ring-red-500/10"
      : "border-border focus:border-accent/50 focus:ring-accent/15"
  }`;
}

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">{children}</label>;
}
function Err({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 flex items-center gap-1.5 text-xs text-danger"><AlertCircle size={13} /><span>{message}</span></p>;
}

export function EditDealModal({
  deal,
  onClose,
  onSave,
}: {
  deal: Deal;
  onClose: () => void;
  onSave: (id: string, input: UpdateDealInput) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<FormData>({
    title: deal.title,
    description: deal.description,
    buyerName: deal.buyerName,
    buyerEmail: deal.buyerEmail,
    sellerName: deal.sellerName,
    sellerEmail: deal.sellerEmail,
    amount: String(deal.amount),
    currency: deal.currency,
    deliveryDate: deal.deliveryDate,
    terms: deal.terms,
    status: deal.status,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave(deal.id, {
      title: form.title,
      description: form.description,
      buyerName: form.buyerName,
      buyerEmail: form.buyerEmail,
      sellerName: form.sellerName,
      sellerEmail: form.sellerEmail,
      amount: Number(form.amount),
      currency: form.currency,
      deliveryDate: form.deliveryDate,
      terms: form.terms,
      status: form.status,
    });
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-deal-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/65"
    >
      <form onSubmit={handleSubmit} className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-accent">Edit deal</p>
            <h2 id="edit-deal-title" className="mt-2 text-xl font-semibold">Edit deal information</h2>
            <p className="mt-1 text-sm text-muted">Update the deal details below. Changes are saved locally.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close edit deal" className="rounded-lg border border-border p-2 text-muted hover:bg-surface-hover hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <Label htmlFor="edit-title">Deal title *</Label>
            <input id="edit-title" className={inputClass(errors.title)} value={form.title} onChange={(e) => setField("title", e.target.value)} />
            <Err message={errors.title} />
          </div>
          <div>
            <Label htmlFor="edit-description">Deal description *</Label>
            <textarea id="edit-description" rows={3} className={inputClass(errors.description)} value={form.description} onChange={(e) => setField("description", e.target.value)} />
            <Err message={errors.description} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="edit-buyerName">Buyer name *</Label>
              <input id="edit-buyerName" className={inputClass(errors.buyerName)} value={form.buyerName} onChange={(e) => setField("buyerName", e.target.value)} />
              <Err message={errors.buyerName} />
            </div>
            <div>
              <Label htmlFor="edit-buyerEmail">Buyer email *</Label>
              <input id="edit-buyerEmail" type="email" className={inputClass(errors.buyerEmail)} value={form.buyerEmail} onChange={(e) => setField("buyerEmail", e.target.value)} />
              <Err message={errors.buyerEmail} />
            </div>
            <div>
              <Label htmlFor="edit-sellerName">Seller name *</Label>
              <input id="edit-sellerName" className={inputClass(errors.sellerName)} value={form.sellerName} onChange={(e) => setField("sellerName", e.target.value)} />
              <Err message={errors.sellerName} />
            </div>
            <div>
              <Label htmlFor="edit-sellerEmail">Seller email *</Label>
              <input id="edit-sellerEmail" type="email" className={inputClass(errors.sellerEmail)} value={form.sellerEmail} onChange={(e) => setField("sellerEmail", e.target.value)} />
              <Err message={errors.sellerEmail} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <Label htmlFor="edit-amount">Amount *</Label>
              <input id="edit-amount" type="number" min="0" step="0.01" className={inputClass(errors.amount)} value={form.amount} onChange={(e) => setField("amount", e.target.value)} />
              <Err message={errors.amount} />
            </div>
            <div>
              <Label htmlFor="edit-currency">Currency *</Label>
              <select id="edit-currency" className={`${inputClass()} `} value={form.currency} onChange={(e) => setField("currency", e.target.value as "NGN" | "USD")}>
                <option value="NGN">NGN (₦)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <select id="edit-status" className={`${inputClass()} `} value={form.status} onChange={(e) => setField("status", e.target.value as Deal["status"])}>
                <option value="awaiting_payment">Awaiting Payment</option>
                <option value="in_progress">In Progress</option>
                <option value="awaiting_confirmation">Awaiting Confirmation</option>
                <option value="ready_for_release">Ready for Release</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="disputed">Disputed</option>
                <option value="pending">Pending (legacy)</option>
                <option value="active">Active (legacy)</option>
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="edit-deliveryDate">Expected delivery date *</Label>
            <input id="edit-deliveryDate" type="date" className={`${inputClass(errors.deliveryDate)} `} value={form.deliveryDate} onChange={(e) => setField("deliveryDate", e.target.value)} />
            <Err message={errors.deliveryDate} />
          </div>
          <div>
            <Label htmlFor="edit-terms">Terms and conditions *</Label>
            <textarea id="edit-terms" rows={3} className={inputClass(errors.terms)} value={form.terms} onChange={(e) => setField("terms", e.target.value)} />
            <Err message={errors.terms} />
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground hover:bg-surface-hover">
            Cancel
          </button>
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover">
            <Save size={16} />
            Save changes
          </button>
        </div>
      </form>
    </dialog>
  );
}
