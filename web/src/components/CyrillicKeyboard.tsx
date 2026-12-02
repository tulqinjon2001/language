"use client";

import { Delete } from "lucide-react";

const ROWS = ["йцукенгшщзхъ", "фывапролджэё", "ячсмитьбю"];

/** Kirill klaviaturasi o'rnatilmagan foydalanuvchilar uchun ekrandagi klaviatura */
export default function CyrillicKeyboard({ onKey, onBackspace }: { onKey: (ch: string) => void; onBackspace: () => void }) {
  const key =
    "grid h-10 min-w-0 flex-1 place-items-center rounded-lg bg-surface text-[15px] font-semibold shadow-soft ring-1 ring-line transition select-none active:scale-95 active:bg-surface-3 sm:h-11";
  return (
    <div className="space-y-1.5 rounded-2xl bg-surface-2 p-2" role="group" aria-label="Kirill klaviaturasi">
      {ROWS.map((row, i) => (
        <div key={i} className="flex gap-1">
          {[...row].map((ch) => (
            <button key={ch} type="button" className={key} onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(ch)}>
              {ch}
            </button>
          ))}
          {i === 2 && (
            <button
              type="button"
              aria-label="O'chirish"
              className={`${key} flex-[1.6] text-muted`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={onBackspace}
            >
              <Delete className="size-4" />
            </button>
          )}
        </div>
      ))}
      <div className="flex gap-1">
        <button type="button" className={`${key} flex-[5] text-xs text-muted`} onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(" ")}>
          probel
        </button>
      </div>
    </div>
  );
}
