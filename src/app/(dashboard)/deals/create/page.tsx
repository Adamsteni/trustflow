"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  FileText,
  Mail,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import { useDeals } from "@/lib/deals-store";
import { formatCurrency, formatDateLong } from "@/lib/utils";
import type { Deal } from "@/types";

type FormData = {
  title: string;
  description: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  sellerEmail: string;
  amount: string; // keep as string for input control
  currency: "NGN" | "USD";
  deliveryDate: string;
  terms: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const initialForm: FormData = {
  title: "",
  description: "",
  buyerName: "",
  buyerEmail: "",
  sellerName: "",
  sellerEmail: "",
  amount: "",
  currency: "NGN",
  deliveryDate: "",
  terms: "",
};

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
  else if (Number.isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
    errors.amount = "Enter a valid amount greater than 0.";
  }

  if (!form.deliveryDate) errors.deliveryDate = "Expected delivery date is required.";
  else {
    const date = new Date(form.deliveryDate + "T00:00:00Z");
    if (Number.isNaN(date.getTime())) errors.deliveryDate = "Enter a valid delivery date.";
  }

  if (!form.terms.trim()) errors.terms = "Deal terms and conditions are required.";

  return errors;
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">
      {children}
    </label>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
      <AlertCircle size={13} />
      <span>{message}</span>
    </p>
  );
}

function inputClass(hasError?: string) {
  return `w-full rounded-xl border bg-surface-muted px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-500/50 focus:border-red-400/60 focus:ring-red-500/10"
      : "border-border focus:border-accent/50 focus:ring-accent/15"
  }`;
}

export default function CreateDealPage() {
  const { addDeal } = useDeals();
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState<"form" | "review" | "success">("form");
  const [createdDeal, setCreatedDeal] = useState<Deal | null>(null);

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear the error for a field when the user edits it.
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleReview(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setStep("review");
  }

  function handleConfirm() {
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStep("form");
      return;
    }

    const deal = addDeal({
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
    });

    setCreatedDeal(deal);
    setStep("success");
  }

  function handleCreateAnother() {
    setForm(initialForm);
    setErrors({});
    setCreatedDeal(null);
    setStep("form");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Create Deal</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Create a new deal
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Set up an escrow agreement. Review the details before confirming.
        </p>
      </div>

      {/* Success notification */}
      {step === "success" && createdDeal && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-400" size={20} />
            <div>
              <p className="font-semibold text-foreground">Deal created successfully</p>
              <p className="mt-1 text-sm text-muted">
                <span className="font-medium text-foreground">{createdDeal.title}</span> was created with ID{" "}
                <span className="font-mono text-accent">{createdDeal.id}</span> and status{" "}
                <span className="text-amber-300">Pending</span>.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/deals"
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-[#07211d] hover:bg-accent-hover"
                >
                  View My Deals
                </Link>
                <button
                  type="button"
                  onClick={handleCreateAnother}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground hover:bg-surface-hover"
                >
                  Create another deal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Form / Review */}
        <div className="xl:col-span-2">
          {step === "form" && (
            <form onSubmit={handleReview} className="panel p-5 sm:p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <FileText size={18} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground">Deal details</h2>
                  <p className="text-sm text-muted">Fill in the information below. You’ll review it before creating the deal.</p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <FieldLabel htmlFor="title">Deal title <span className="text-red-400">*</span></FieldLabel>
                  <input
                    id="title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setField("title", e.target.value)}
                    placeholder="e.g. Website redesign escrow"
                    className={inputClass(errors.title)}
                  />
                  <ErrorText message={errors.title} />
                </div>

                <div>
                  <FieldLabel htmlFor="description">Deal description <span className="text-red-400">*</span></FieldLabel>
                  <textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => setField("description", e.target.value)}
                    placeholder="Describe what this escrow deal is for..."
                    rows={4}
                    className={inputClass(errors.description)}
                  />
                  <ErrorText message={errors.description} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="buyerName">Buyer name <span className="text-red-400">*</span></FieldLabel>
                    <div className="relative">
                      <User size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="buyerName"
                        type="text"
                        value={form.buyerName}
                        onChange={(e) => setField("buyerName", e.target.value)}
                        placeholder="Buyer full name"
                        className={`${inputClass(errors.buyerName)} pl-9`}
                      />
                    </div>
                    <ErrorText message={errors.buyerName} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="buyerEmail">Buyer email <span className="text-red-400">*</span></FieldLabel>
                    <div className="relative">
                      <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="buyerEmail"
                        type="email"
                        value={form.buyerEmail}
                        onChange={(e) => setField("buyerEmail", e.target.value)}
                        placeholder="buyer@example.com"
                        className={`${inputClass(errors.buyerEmail)} pl-9`}
                      />
                    </div>
                    <ErrorText message={errors.buyerEmail} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="sellerName">Seller name <span className="text-red-400">*</span></FieldLabel>
                    <div className="relative">
                      <User size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="sellerName"
                        type="text"
                        value={form.sellerName}
                        onChange={(e) => setField("sellerName", e.target.value)}
                        placeholder="Seller full name"
                        className={`${inputClass(errors.sellerName)} pl-9`}
                      />
                    </div>
                    <ErrorText message={errors.sellerName} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="sellerEmail">Seller email <span className="text-red-400">*</span></FieldLabel>
                    <div className="relative">
                      <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="sellerEmail"
                        type="email"
                        value={form.sellerEmail}
                        onChange={(e) => setField("sellerEmail", e.target.value)}
                        placeholder="seller@example.com"
                        className={`${inputClass(errors.sellerEmail)} pl-9`}
                      />
                    </div>
                    <ErrorText message={errors.sellerEmail} />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="amount">Deal amount <span className="text-red-400">*</span></FieldLabel>
                    <div className="relative">
                      <Wallet size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="amount"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.amount}
                        onChange={(e) => setField("amount", e.target.value)}
                        placeholder="0.00"
                        className={`${inputClass(errors.amount)} pl-9`}
                      />
                    </div>
                    <ErrorText message={errors.amount} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="currency">Currency <span className="text-red-400">*</span></FieldLabel>
                    <select
                      id="currency"
                      value={form.currency}
                      onChange={(e) => setField("currency", e.target.value as "NGN" | "USD")}
                      className={`${inputClass()} [color-scheme:dark]`}
                    >
                      <option value="NGN">NGN (₦)</option>
                      <option value="USD">USD ($)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="deliveryDate">Expected delivery date <span className="text-red-400">*</span></FieldLabel>
                  <div className="relative">
                    <Calendar size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="deliveryDate"
                      type="date"
                      value={form.deliveryDate}
                      onChange={(e) => setField("deliveryDate", e.target.value)}
                      className={`${inputClass(errors.deliveryDate)} pl-9 [color-scheme:dark]`}
                    />
                  </div>
                  <ErrorText message={errors.deliveryDate} />
                </div>

                <div>
                  <FieldLabel htmlFor="terms">Deal terms and conditions <span className="text-red-400">*</span></FieldLabel>
                  <textarea
                    id="terms"
                    value={form.terms}
                    onChange={(e) => setField("terms", e.target.value)}
                    placeholder="e.g. 50% released on milestone approval, 50% on final delivery."
                    rows={4}
                    className={inputClass(errors.terms)}
                  />
                  <ErrorText message={errors.terms} />
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
                <p className="text-xs text-muted-foreground sm:mr-auto">Fields marked with <span className="text-red-400">*</span> are required.</p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-[#07211d] transition hover:bg-accent-hover"
                >
                  Review deal
                </button>
              </div>
            </form>
          )}

          {step === "review" && (
            <div className="panel p-5 sm:p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground">Review deal details</h2>
                  <p className="text-sm text-muted">Confirm everything is correct before creating this deal.</p>
                </div>
              </div>

              <div className="space-y-5">
                <ReviewSection title="Deal information">
                  <ReviewRow label="Title" value={form.title} />
                  <ReviewRow label="Description" value={form.description} />
                  <ReviewRow label="Amount" value={formatCurrency(Number(form.amount), form.currency)} />
                  <ReviewRow label="Currency" value={form.currency} />
                  <ReviewRow label="Expected delivery date" value={formatDateLong(form.deliveryDate)} />
                </ReviewSection>

                <ReviewSection title="Buyer">
                  <ReviewRow label="Name" value={form.buyerName} />
                  <ReviewRow label="Email" value={form.buyerEmail} />
                </ReviewSection>

                <ReviewSection title="Seller">
                  <ReviewRow label="Name" value={form.sellerName} />
                  <ReviewRow label="Email" value={form.sellerEmail} />
                </ReviewSection>

                <ReviewSection title="Terms and conditions">
                  <p className="text-sm leading-6 text-foreground whitespace-pre-wrap">{form.terms}</p>
                </ReviewSection>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setStep("form")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-surface-hover"
                >
                  <ArrowLeft size={16} />
                  Back to edit
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-[#07211d] transition hover:bg-accent-hover"
                >
                  <BadgeCheck size={16} />
                  Confirm & create deal
                </button>
              </div>
            </div>
          )}

          {step === "success" && createdDeal && (
            <div className="panel p-5 sm:p-6">
              <h2 className="text-base font-semibold text-foreground">Created deal summary</h2>
              <p className="mt-1 text-sm text-muted">This deal was saved in the app’s local state (mock data).</p>
              <div className="mt-5 space-y-5">
                <ReviewSection title="Deal information">
                  <ReviewRow label="Deal ID" value={createdDeal.id} mono />
                  <ReviewRow label="Status" value="Pending" />
                  <ReviewRow label="Title" value={createdDeal.title} />
                  <ReviewRow label="Amount" value={formatCurrency(createdDeal.amount, createdDeal.currency)} />
                  <ReviewRow label="Delivery date" value={formatDateLong(createdDeal.deliveryDate)} />
                </ReviewSection>
                <ReviewSection title="Participants">
                  <ReviewRow label="Buyer" value={`${createdDeal.buyerName} (${createdDeal.buyerEmail})`} />
                  <ReviewRow label="Seller" value={`${createdDeal.sellerName} (${createdDeal.sellerEmail})`} />
                </ReviewSection>
              </div>
            </div>
          )}
        </div>

        {/* Side info panel */}
        <div className="space-y-6">
          <div className="panel p-5">
            <h3 className="text-sm font-semibold text-foreground">How it works</h3>
            <ol className="mt-4 space-y-4 text-sm">
              <StepItem number="1" title="Fill in deal details" text="Enter the buyer, seller, amount, and terms." active={step === "form"} />
              <StepItem number="2" title="Review & confirm" text="Check the details before creating the deal." active={step === "review"} />
              <StepItem number="3" title="Deal created (Pending)" text="The deal is saved locally and appears in My Deals." active={step === "success"} />
            </ol>
          </div>

          <div className="panel p-5">
            <h3 className="text-sm font-semibold text-foreground">Note</h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              This is a mock flow. No real payment gateway or external API is used. Created deals are stored in local app state for this session.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
    </div>
  );
}

function ReviewRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="grid gap-1 sm:grid-cols-3 sm:gap-4">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
      <p className={`text-sm text-foreground sm:col-span-2 ${mono ? "font-mono text-accent" : ""}`}>{value}</p>
    </div>
  );
}

function StepItem({
  number,
  title,
  text,
  active,
}: {
  number: string;
  title: string;
  text: string;
  active: boolean;
}) {
  return (
    <li className="flex gap-3">
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
          active ? "bg-accent text-[#07211d]" : "bg-surface-muted text-muted border border-border"
        }`}
      >
        {number}
      </span>
      <div>
        <p className={`font-medium ${active ? "text-foreground" : "text-muted"}`}>{title}</p>
        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{text}</p>
      </div>
    </li>
  );
}
