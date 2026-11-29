"use client";

import React from "react";
import { NAMA_HARI, newKey } from "@/lib/jadwal";
import type { DayDraft, ModeJam, ScheduleDraft, SpecialDraft } from "@/types/places.types";

interface ScheduleEditorProps {
  value: ScheduleDraft;
  onChange: (next: ScheduleDraft) => void;
  errors: Record<string, string>;
}

const inputCls =
  "px-2 py-1.5 bg-[#f6f7f8] border border-neutral-200/80 rounded-lg text-xs text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#718255] disabled:opacity-40";

function ModeSelect({ value, onChange, label }: { value: ModeJam; onChange: (m: ModeJam) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as ModeJam)} className={inputCls}>
      <option value="jam">Buka</option>
      <option value="24">24 jam</option>
      <option value="tutup">Tutup</option>
    </select>
  );
}

function JamInputs<T extends DayDraft | SpecialDraft>({
  row,
  onChange,
  label,
}: {
  row: T;
  onChange: (patch: Partial<T>) => void;
  label: string;
}) {
  const disabled = row.mode !== "jam";
  return (
    <>
      <input
        type="time"
        aria-label={`Jam buka ${label}`}
        value={row.buka}
        disabled={disabled}
        onChange={(e) => onChange({ buka: e.target.value } as Partial<T>)}
        className={inputCls}
      />
      <span className="text-[11px] text-neutral-400">–</span>
      <input
        type="time"
        aria-label={`Jam tutup ${label}`}
        value={row.tutup}
        disabled={disabled}
        onChange={(e) => onChange({ tutup: e.target.value } as Partial<T>)}
        className={inputCls}
      />
    </>
  );
}

/** Editor jam operasional: jadwal mingguan per hari + jadwal khusus per tanggal. */
export default function ScheduleEditor({ value, onChange, errors }: ScheduleEditorProps) {
  const setDay = (hari: number, patch: Partial<DayDraft>) =>
    onChange({ ...value, mingguan: value.mingguan.map((d) => (d.hari === hari ? { ...d, ...patch } : d)) });
  const setSpecial = (key: string, patch: Partial<SpecialDraft>) =>
    onChange({ ...value, khusus: value.khusus.map((k) => (k.key === key ? { ...k, ...patch } : k)) });
  const copyMonday = () => {
    const senin = value.mingguan[0];
    onChange({ ...value, mingguan: value.mingguan.map((d) => ({ ...d, mode: senin.mode, buka: senin.buka, tutup: senin.tutup })) });
  };

  return (
    <fieldset className="space-y-3" data-testid="editor-jam-operasional">
      <div className="flex items-center justify-between gap-2">
        <legend className="block text-xs font-semibold text-neutral-700">Jam Operasional</legend>
        <label className="flex items-center gap-2 text-[11px] text-neutral-600 cursor-pointer">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(e) => onChange({ ...value, enabled: e.target.checked })}
            className="accent-[#718255]"
          />
          Atur jadwal
        </label>
      </div>

      {!value.enabled ? (
        <p className="text-[11px] text-neutral-400">Jam operasional belum tersedia. Centang &quot;Atur jadwal&quot; untuk mengisi.</p>
      ) : (
        <>
          <div className="space-y-1.5">
            {value.mingguan.map((d) => (
              <div key={d.hari}>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="w-14 text-[11px] font-medium text-neutral-600">{NAMA_HARI[d.hari]}</span>
                  <ModeSelect label={`Status ${NAMA_HARI[d.hari]}`} value={d.mode} onChange={(mode) => setDay(d.hari, { mode })} />
                  <JamInputs row={d} label={NAMA_HARI[d.hari]} onChange={(patch) => setDay(d.hari, patch)} />
                  {d.mode === "jam" && d.buka && d.tutup && d.tutup < d.buka && (
                    <span className="text-[10px] text-neutral-400">lewat tengah malam</span>
                  )}
                </div>
                {errors[`hari-${d.hari}`] && <p className="text-[10px] text-rose-600 ml-14 mt-0.5">{errors[`hari-${d.hari}`]}</p>}
              </div>
            ))}
          </div>
          <button type="button" onClick={copyMonday} className="text-[11px] text-[#718255] hover:underline cursor-pointer">
            Samakan semua hari dengan Senin
          </button>

          <div className="pt-2 border-t border-neutral-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-600">Jadwal khusus (libur/event)</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    khusus: [...value.khusus, { key: newKey("khusus"), tanggal: "", mode: "tutup", buka: "08:00", tutup: "17:00", keterangan: "" }],
                  })
                }
                className="text-[11px] text-[#718255] hover:underline cursor-pointer"
              >
                + Tambah tanggal
              </button>
            </div>
            {value.khusus.length === 0 && <p className="text-[11px] text-neutral-400">Belum ada jadwal khusus.</p>}
            {value.khusus.map((k) => (
              <div key={k.key}>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="date"
                    aria-label="Tanggal jadwal khusus"
                    value={k.tanggal}
                    onChange={(e) => setSpecial(k.key, { tanggal: e.target.value })}
                    className={inputCls}
                  />
                  <ModeSelect label="Status jadwal khusus" value={k.mode} onChange={(mode) => setSpecial(k.key, { mode })} />
                  <JamInputs row={k} label="jadwal khusus" onChange={(patch) => setSpecial(k.key, patch)} />
                  <input
                    type="text"
                    aria-label="Keterangan jadwal khusus"
                    placeholder="Keterangan, mis. Libur Natal"
                    maxLength={150}
                    value={k.keterangan}
                    onChange={(e) => setSpecial(k.key, { keterangan: e.target.value })}
                    className={`${inputCls} flex-1 min-w-[8rem]`}
                  />
                  <button
                    type="button"
                    aria-label="Hapus jadwal khusus"
                    onClick={() => onChange({ ...value, khusus: value.khusus.filter((x) => x.key !== k.key) })}
                    className="text-neutral-400 hover:text-rose-600 text-sm px-1 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
                {errors[`khusus-${k.key}`] && <p className="text-[10px] text-rose-600 mt-0.5">{errors[`khusus-${k.key}`]}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </fieldset>
  );
}
