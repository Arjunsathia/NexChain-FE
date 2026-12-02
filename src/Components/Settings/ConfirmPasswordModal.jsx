import React, { useEffect, useState } from "react";
import { Modal, ModalHeader } from "@/Components/ui/modal";
import { inputClass, primaryButton, secondaryButton } from "./settingsStyles";

/** Asks for the account password before a sensitive change, such as turning on 2FA */
export default function ConfirmPasswordModal({ open, onClose, onConfirm, busy, title = "Confirm it's you", subtitle }) {
  const [password, setPassword] = useState("");

  // Never keep a typed password around after the dialog closes
  useEffect(() => {
    if (!open) setPassword("");
  }, [open]);

  const submit = (e) => {
    e.preventDefault();
    if (password) onConfirm(password);
  };

  return (
    <Modal open={open} onClose={onClose} size="sm" label={title}>
      <form onSubmit={submit}>
        <ModalHeader title={title} subtitle={subtitle || "Enter your password to continue."} onClose={onClose} />
        <div className="space-y-4 px-5 pb-5">
          <label htmlFor="confirm-password" className="sr-only">
            Password
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className={inputClass}
          />
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className={`${secondaryButton} flex-1`}>
              Cancel
            </button>
            <button type="submit" disabled={!password || busy} className={`${primaryButton} flex-1`}>
              {busy ? "Checking…" : "Continue"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
