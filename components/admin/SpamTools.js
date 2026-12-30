"use client";
import { emptySpamAction, sweepSpamAction } from "@/app/admin/_actions/crm";
import { ConfirmButton, useAction } from "@/components/admin/ui";

// Inbox: move older sales/SEO pitches to Spam. Spam tab: delete them all.
export default function SpamTools({ view, spamCount, canDelete }) {
  const { run, pending, toast } = useAction();

  if (view === "spam") {
    return (
      <div className="adm-row adm-spam-tools">
        {toast}
        <p className="adm-muted">
          Sales, SEO and marketing pitches land here instead of your inbox, and no email is sent for them. If a real
          customer ends up here, press <b>Not spam</b>.
        </p>
        {canDelete && spamCount > 0 && (
          <ConfirmButton
            confirm={`Delete all ${spamCount} spam messages permanently?`}
            onConfirm={() => run(() => emptySpamAction(), "Spam deleted")}
          >
            <i className="fas fa-trash-alt" /> Empty spam
          </ConfirmButton>
        )}
      </div>
    );
  }
  return (
    <div className="adm-row adm-spam-tools">
      {toast}
      <button
        type="button"
        className="adm-btn adm-btn-ghost adm-btn-sm"
        disabled={pending}
        onClick={() => run(() => sweepSpamAction(), "Inbox checked — any pitches are now in Spam")}
      >
        <i className="fas fa-filter" /> {pending ? "Checking…" : "Move sales & SEO pitches to Spam"}
      </button>
    </div>
  );
}
