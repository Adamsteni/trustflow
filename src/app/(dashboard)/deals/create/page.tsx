import { PlusCircle } from "lucide-react";

export default function CreateDealPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Create Deal</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Create a new deal
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Set up an escrow agreement for a new project or transaction.
        </p>
      </div>

      <div className="panel flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <PlusCircle size={26} />
        </div>
        <h2 className="mt-5 text-lg font-semibold text-foreground">Deal creation form coming next</h2>
        <p className="mt-2 max-w-md text-sm text-muted">
          This page is a placeholder for now. In a later stage, we’ll add a proper form with validation and mock submission.
        </p>
      </div>
    </div>
  );
}
