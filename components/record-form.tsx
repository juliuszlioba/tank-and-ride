"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { FormState, FormValues } from "@/app/(app)/records/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { previewLine, type Environment } from "@/lib/records";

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
  returnTo,
  submitLabel = "Save",
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: FormValues;
  prevKm?: number;
  returnTo: "/" | "/records";
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const values = state.values ?? initial;

  const [km, setKm] = useState(values.kilometrage);
  const [litres, setLitres] = useState(values.tank_add);
  const [gauge, setGauge] = useState(values.tank_mark);
  const [environment, setEnvironment] = useState(values.environment);
  const errors = state.errors ?? {};

  const preview = previewLine(
    km.trim() === "" ? Number.NaN : Number(km.replace(/\s/g, "")),
    litres.trim() === "" ? Number.NaN : Number(litres.replace(",", ".")),
    prevKm,
  );

  return (
    <form action={formAction} className="flex w-full max-w-md flex-col gap-6">
      <input type="hidden" name="returnTo" value={returnTo} />

      <Field id="kilometrage" label="Odometer (km)" error={errors.kilometrage}>
        <Input
          id="kilometrage"
          name="kilometrage"
          inputMode="numeric"
          autoComplete="off"
          value={km}
          onChange={(e) => setKm(e.target.value)}
          aria-invalid={!!errors.kilometrage}
          className="h-12 text-lg"
          placeholder={prevKm !== undefined ? `more than ${prevKm}` : undefined}
        />
      </Field>

      <Field id="tank_add" label="Litres added" error={errors.tank_add}>
        <Input
          id="tank_add"
          name="tank_add"
          inputMode="decimal"
          autoComplete="off"
          value={litres}
          onChange={(e) => setLitres(e.target.value)}
          aria-invalid={!!errors.tank_add}
          className="h-12 text-lg"
        />
      </Field>

      <Field label="Gauge before filling" error={errors.tank_mark}>
        <input type="hidden" name="tank_mark" value={gauge} />
        <ToggleGroup
          variant="outline"
          spacing={0}
          value={gauge ? [gauge] : []}
          onValueChange={(v: string[]) => setGauge(v[0] ?? "")}
          className="w-full"
          aria-label="Gauge before filling"
        >
          {GAUGE.map((g) => (
            <ToggleGroupItem key={g} value={g} className="h-12 flex-1 text-base aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90">
              {g}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>

      <Field label="Environment" error={errors.environment}>
        <input type="hidden" name="environment" value={environment} />
        <ToggleGroup
          variant="outline"
          spacing={0}
          value={environment ? [environment] : []}
          onValueChange={(v: string[]) => setEnvironment(v[0] ?? "")}
          className="w-full"
          aria-label="Environment"
        >
          {ENVIRONMENT_OPTIONS.map((o) => (
            <ToggleGroupItem key={o.value} value={o.value} className="h-12 flex-1 text-base aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90">
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>

      <p className="min-h-5 text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {preview}
      </p>

      {errors.form && (
        <p role="alert" className="text-sm text-destructive">
          {errors.form}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Button type="submit" disabled={pending} className="h-12 text-base">
          {pending ? "Saving…" : submitLabel}
        </Button>
        <Link href={returnTo} className={buttonVariants({ variant: "ghost", className: "h-11" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id?: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      {id ? <Label htmlFor={id}>{label}</Label> : <span className="text-sm font-medium">{label}</span>}
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
