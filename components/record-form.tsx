"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { FormState, FormValues } from "@/app/(app)/records/actions";
import { cn } from "@/lib/utils";
import {
  compareToAverage,
  consumptionBand,
  formatKm,
  previewStats,
  type Environment,
} from "@/lib/records";

const GAUGE = ["0", "1", "2", "3", "4", "5"];
const ENVIRONMENT_OPTIONS: { value: Environment; label: string }[] = [
  { value: "city", label: "City" },
  { value: "nature", label: "Nature" },
  { value: "mix", label: "Mix" },
];

export function RecordForm({
  action,
  initial,
  prevKm,
  average,
  returnTo,
  title,
  submitLabel = "Save fill-up",
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: FormValues;
  prevKm?: number;
  /** Overall L/100 km, for the "above/below average" line; null with too few records. */
  average: number | null;
  returnTo: "/" | "/records";
  title: string;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const values = state.values ?? initial;

  const [km, setKm] = useState(values.kilometrage);
  const [litres, setLitres] = useState(values.tank_add);
  const [gauge, setGauge] = useState(values.tank_mark);
  const [environment, setEnvironment] = useState(values.environment);
  const errors = state.errors ?? {};

  const preview = previewStats(
    km.trim() === "" ? Number.NaN : Number(km.replace(/\s/g, "")),
    litres.trim() === "" ? Number.NaN : Number(litres.replace(",", ".")),
    prevKm,
  );
  const band =
    preview && average !== null
      ? consumptionBand(preview.consumption, average)
      : null;

  return (
    <form
      action={formAction}
      className="flex w-full flex-col gap-8 pb-28 md:grid md:grid-cols-[minmax(0,1fr)_16rem] md:items-start md:gap-x-10 md:gap-y-10 md:pb-0 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-x-14"
    >
      <input type="hidden" name="returnTo" value={returnTo} />

      <div className="flex items-center justify-between md:col-span-2 md:border-b md:border-border md:pb-6">
        <h1 className="num text-[28px] leading-none font-bold tracking-[0.02em] uppercase">
          {title}
        </h1>
        <Link
          href={returnTo}
          aria-label="Cancel"
          className="grid size-11 place-items-center rounded-full bg-muted transition hover:bg-accent active:scale-95"
        >
          <X className="size-[18px]" strokeWidth={2.4} />
        </Link>
      </div>

      {/* Mobile: one column. Tablet/desktop: inputs left, live readout + save on the right. */}
      <div className="flex flex-col gap-8 md:gap-10">
        <Field
          id="kilometrage"
          label="Odometer"
          hint={prevKm !== undefined ? `last ${formatKm(prevKm)}` : undefined}
          error={errors.kilometrage}
        >
          <BigInput
            id="kilometrage"
            name="kilometrage"
            inputMode="numeric"
            unit="km"
            value={km}
            onChange={setKm}
            invalid={!!errors.kilometrage}
            placeholder={prevKm !== undefined ? String(prevKm + 1) : "0"}
          />
        </Field>

        <Field id="tank_add" label="Fuel added" error={errors.tank_add}>
          <BigInput
            id="tank_add"
            name="tank_add"
            inputMode="decimal"
            unit="L"
            value={litres}
            onChange={setLitres}
            invalid={!!errors.tank_add}
            placeholder="0.00"
          />
        </Field>

        <Field
          label="Gauge before fill"
          hint={
            gauge === ""
              ? undefined
              : gauge === "0"
                ? "on reserve"
                : `${gauge} of 5`
          }
          error={errors.tank_mark}
        >
          <input type="hidden" name="tank_mark" value={gauge} />
          <div
            role="group"
            aria-label="Gauge before fill"
            className="mt-2 grid grid-cols-[auto_repeat(6,1fr)_auto] items-end gap-1.5"
          >
            <span
              className="num pb-3 font-bold text-muted-foreground"
              aria-hidden="true"
            >
              E
            </span>
            {GAUGE.map((g, i) => {
              const selected = gauge === g;
              const lit = gauge !== "" && i < Number(gauge);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Gauge ${g} of 5`}
                  onClick={() => setGauge(g)}
                  style={{ height: 44 + i * 5 }}
                  className={cn(
                    "num flex items-end justify-center rounded-lg pb-2 text-[15px] font-semibold transition-[background-color,color,transform] active:scale-95",
                    // 0 is reserve, so it reads red; every other step stays amber.
                    selected
                      ? i === 0
                        ? "bg-red text-white"
                        : "bg-amber text-[#1a1200]"
                      : lit
                        ? i === 0
                          ? "bg-red/20 text-red"
                          : "bg-amber/20 text-amber"
                        : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {g}
                </button>
              );
            })}
            <span
              className="num pb-3 font-bold text-muted-foreground"
              aria-hidden="true"
            >
              F
            </span>
          </div>
        </Field>

        <Field label="Riding" error={errors.environment}>
          <input type="hidden" name="environment" value={environment} />
          <div role="group" aria-label="Riding" className="flex gap-7">
            {ENVIRONMENT_OPTIONS.map((o) => (
              <button
                key={o.value}
                type="button"
                aria-pressed={environment === o.value}
                onClick={() => setEnvironment(o.value)}
                className={cn(
                  "num relative h-11 text-[22px] font-bold tracking-[0.1em] text-dim uppercase transition-[color,transform] hover:text-muted-foreground active:scale-[0.96] aria-pressed:text-foreground",
                  "after:absolute after:right-[0.1em] after:bottom-1 after:left-0 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-full after:bg-red after:transition-transform aria-pressed:after:scale-x-100",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </Field>
      </div>

      <aside className="flex flex-col gap-8 md:sticky md:top-6 md:gap-7 md:rounded-3xl md:border md:border-border md:bg-card md:p-6 lg:p-7">
        {/* Mobile: its own card. Tablet/desktop: the box drops away and the aside is the card. */}
        <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-5 md:contents">
          <span className="label">This fill-up</span>
          <div
            className="grid grid-cols-2 md:-mt-1 md:grid-cols-1 md:gap-6"
            aria-live="polite"
          >
            <div>
              <span className="label">Distance</span>
              <strong className="num mt-2.5 block text-[38px] leading-none font-bold md:text-[44px]">
                {preview ? `+${formatKm(preview.distance)}` : "—"}
              </strong>
              <small className="text-[13px] text-muted-foreground">
                km since last fill
              </small>
            </div>
            <div className="border-l border-border pl-5 md:border-t md:border-l-0 md:pt-6 md:pl-0">
              <span className="label">Consumption</span>
              <strong className="num mt-2.5 block text-[38px] leading-none font-bold md:text-[56px]">
                {preview ? preview.consumption.toFixed(1) : "—"}
              </strong>
              <small
                className={cn(
                  "text-[13px] text-muted-foreground",
                  band === "high" && "text-amber",
                  band === "low" && "text-green",
                )}
              >
                {preview && average !== null
                  ? compareToAverage(preview.consumption, average)
                  : "L/100 km"}
              </small>
            </div>
          </div>
        </div>

        {errors.form && (
          <p role="alert" className="text-sm text-destructive">
            {errors.form}
          </p>
        )}

        <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-background from-75% to-transparent px-4 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:static md:bg-none md:p-0">
          <button
            type="submit"
            disabled={pending}
            className="num h-[58px] w-full rounded-2xl bg-primary text-lg font-bold tracking-[0.16em] text-white uppercase transition hover:bg-red active:scale-[0.98] disabled:opacity-60"
          >
            {pending ? "Saving…" : submitLabel}
          </button>
        </div>
      </aside>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        {id ? (
          <label htmlFor={id} className="label">
            {label}
          </label>
        ) : (
          <span className="label">{label}</span>
        )}
        {hint && (
          <span className="text-[13px] text-muted-foreground">{hint}</span>
        )}
      </div>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function BigInput({
  id,
  name,
  inputMode,
  unit,
  value,
  onChange,
  invalid,
  placeholder,
}: {
  id: string;
  name: string;
  inputMode: "numeric" | "decimal";
  unit: string;
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
  placeholder?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline gap-2 border-b-2 transition-colors focus-within:border-red",
        invalid ? "border-destructive" : "border-border",
      )}
    >
      <input
        id={id}
        name={name}
        inputMode={inputMode}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        placeholder={placeholder}
        className="num min-w-0 flex-1 bg-transparent pb-1 text-[52px] leading-[1.1] font-semibold tracking-[0.02em] outline-none placeholder:text-[#26262b]"
      />
      <span className="num text-lg font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        {unit}
      </span>
    </div>
  );
}
