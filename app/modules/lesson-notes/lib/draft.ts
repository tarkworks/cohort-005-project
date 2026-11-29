export type SavedNote = { body: string; updatedAt: string };

export type NoteDraftInput = {
  draft: string;
  saved: SavedNote | null;
  limit: number;
  isSaving: boolean;
  // The server's error for a save, with the text that save sent. Editing the
  // text makes the error out of date, so it shows only while the text matches.
  error: SaveError | undefined;
};

export type SaveError = { message: string; sentDraft: string };

export type NoteDraftStatus =
  | { kind: "saving" }
  | { kind: "error"; message: string }
  | { kind: "unsaved" }
  | { kind: "saved"; updatedAt: string }
  | { kind: "empty" };

export type NoteDraft = {
  length: number;
  limit: number;
  tooLong: boolean;
  canSave: boolean;
  status: NoteDraftStatus;
};

export function describeDraft(input: NoteDraftInput): NoteDraft {
  const { draft, saved, limit, isSaving, error } = input;
  // The server trims before it stores and judges the limit on that, so count
  // and compare what it would store.
  const trimmed = draft.trim();
  const tooLong = trimmed.length > limit;
  const changed = trimmed !== saved?.body;
  const canSave = !isSaving && !tooLong && trimmed.length > 0 && changed;

  return {
    length: trimmed.length,
    limit,
    tooLong,
    canSave,
    status: statusOf({ isSaving, draft, error, changed, trimmed, saved }),
  };
}

function statusOf({
  isSaving,
  draft,
  error,
  changed,
  trimmed,
  saved,
}: {
  isSaving: boolean;
  draft: string;
  error: SaveError | undefined;
  changed: boolean;
  trimmed: string;
  saved: SavedNote | null;
}): NoteDraftStatus {
  if (isSaving) return { kind: "saving" };
  if (error && error.sentDraft === draft)
    return { kind: "error", message: error.message };
  if (changed && trimmed.length > 0) return { kind: "unsaved" };
  if (saved && !changed) return { kind: "saved", updatedAt: saved.updatedAt };
  return { kind: "empty" };
}
