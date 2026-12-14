"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Upload } from "lucide-react";
import styles from "./inputs.module.css";
import admin from "./admin.module.css";

const MAX_BYTES = 4 * 1024 * 1024; // même limite que le serveur (src/lib/pdf-upload.ts)

type PdfFieldProps = {
  label: string;
  /** Route d'admin qui accepte POST (multipart « file ») et DELETE. */
  endpoint: string;
  defaultValue: string | null;
  /** Texte quand aucun PDF n'est déposé. */
  emptyText: string;
  hint: string;
  /** Question posée avant le retrait. */
  confirmRemove: string;
  /** Libellé du lien si l'URL actuelle n'est pas un PDF déposé ici (ancien lien externe). */
  isLocal?: (url: string) => boolean;
};

/** PDF déposé directement en base via `endpoint`, sans passer par l'enregistrement d'un formulaire. */
export function PdfField({ label, endpoint, defaultValue, emptyText, hint, confirmRemove, isLocal }: PdfFieldProps) {
  const id = useId();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  async function call(init: RequestInit, done: string) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(endpoint, init);
      const body = (await res.json().catch(() => ({}))) as { url?: string | null; error?: string };
      if (!res.ok) throw new Error(body.error ?? "Échec de l’opération.");
      setUrl(body.url ?? null);
      setMessage({ text: done, error: false });
      router.refresh();
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : "Échec de l’opération.", error: true });
    } finally {
      setBusy(false);
    }
  }

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf") {
      setMessage({ text: "Seuls les PDF sont acceptés.", error: true });
      return;
    }
    if (file.size > MAX_BYTES) {
      setMessage({ text: "Fichier trop lourd : 4 Mo maximum.", error: true });
      return;
    }
    const body = new FormData();
    body.append("file", file);
    void call({ method: "POST", body }, "PDF en ligne.");
  }

  function onRemove() {
    if (!window.confirm(confirmRemove)) return;
    void call({ method: "DELETE" }, "PDF retiré du site.");
  }

  const local = url ? (isLocal ? isLocal(url) : true) : false;

  return (
    <div className={admin.field}>
      <span className={admin.label} id={`${id}-label`}>
        {label}
      </span>

      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className={styles.fileLink}>
          <FileText size={18} strokeWidth={1.75} aria-hidden="true" />
          {local ? "Voir le PDF actuel" : "Ancien lien (à remplacer)"}
        </a>
      ) : (
        <p className={admin.hint}>{emptyText}</p>
      )}

      <div className={admin.rowActions}>
        <button
          type="button"
          className={admin.btn}
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-describedby={`${id}-label`}
        >
          <Upload size={16} strokeWidth={1.75} aria-hidden="true" />
          {busy ? "Envoi…" : url ? "Remplacer" : "Déposer un PDF"}
        </button>
        {url && !busy && (
          <button type="button" className={`${admin.btn} ${admin.btnGhost}`} onClick={onRemove}>
            Retirer
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        onChange={onFile}
        hidden
        aria-labelledby={`${id}-label`}
      />
      <p className={admin.hint}>{hint}</p>
      {message && (
        <p className={message.error ? admin.error : admin.hint} role={message.error ? "alert" : "status"}>
          {message.text}
        </p>
      )}
    </div>
  );
}
