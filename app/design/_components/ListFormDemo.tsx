"use client";

import { useState } from "react";
import Alert from "../../components/Alert";
import { PrimaryButton, SecondaryButton } from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import FilterChip from "../../components/FilterChip";
import FilterGroup from "../../components/FilterGroup";
import { AffixInput, Checkbox, Field, FormSection, Select, TextInput, Textarea } from "../../components/Form";
import Pagination from "../../components/Pagination";
import ProductListItem from "../../components/ProductListItem";
import SegmentedControl from "../../components/SegmentedControl";
import TilePicker from "../../components/TilePicker";
import { sampleProducts as topSaver } from "../../data/samples";

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-4 mt-10 text-[11px] uppercase tracking-wider text-zinc-500">{children}</h3>;
}

export function FormsDemo() {
  const [emoji, setEmoji] = useState("🍊");
  const [tile, setTile] = useState("bg-orange-50");
  return (
    <>
      <Label>field-label · field-hint · field-error · input · input-error · select · textarea · form-section</Label>
      <FormSection title="Basic information" description="Form sections group related fields in a 2-column grid.">
        <Field id="ds-name" label="Product name" required hint="e.g. Blood Oranges, 1kg Net">
          <TextInput id="ds-name" placeholder="Product name" />
        </Field>
        <Field id="ds-brand" label="Brand" required error="Enter the brand.">
          <TextInput id="ds-brand" invalid placeholder="Farmart" />
        </Field>
        <Field id="ds-cat" label="Category" required>
          <Select id="ds-cat" defaultValue="">
            <option value="">Choose a category</option>
            <option>🍊 Fruits & Vegetables</option>
          </Select>
        </Field>
        <Field id="ds-price" label="Price" required hint="Prefixed input">
          <AffixInput id="ds-price" prefix="$" type="number" placeholder="0.00" />
        </Field>
        <Field id="ds-desc" label="Description" hint="0/300 characters" className="sm:col-span-2">
          <Textarea id="ds-desc" placeholder="Where it comes from, how it tastes…" />
        </Field>
        <Field id="ds-disabled" label="Disabled">
          <TextInput id="ds-disabled" disabled value="Read only value" />
        </Field>
      </FormSection>

      <Label>checkbox · tile-picker · tile-picker-selected</Label>
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="flex flex-col gap-2.5 rounded-md bg-zinc-50 p-6">
          <Checkbox label="Fruits & Vegetables" count={6} defaultChecked />
          <Checkbox label="Raw Meats" count={4} />
          <Checkbox label="On sale" />
        </div>
        <div className="flex flex-col gap-3 rounded-md bg-zinc-50 p-6 sm:col-span-2">
          <TilePicker id="ds-emoji" label="Product art" value={emoji} onChange={setEmoji} options={["🍊", "🍎", "🥭", "🥩", "🍞", "🧀", "🍺"].map((e) => ({ value: e, label: e, content: e, className: tile }))} />
          <TilePicker id="ds-tile" label="Tile color" value={tile} onChange={setTile} options={["bg-orange-50", "bg-rose-50", "bg-lime-50", "bg-sky-50", "bg-indigo-100", "bg-stone-100"].map((t) => ({ value: t, label: t, className: t }))} />
        </div>
      </div>

      <Label>alert-error · alert-success · alert-info · alert-*-rule</Label>
      <div className="grid gap-4 lg:grid-cols-3">
        <Alert tone="error" title="Please fix 2 fields before saving.">
          <ul className="list-inside list-disc">
            <li>Enter the brand.</li>
            <li>Choose a category.</li>
          </ul>
        </Alert>
        <Alert tone="success" title="Product created">Blood Oranges is now on the shelf.</Alert>
        <Alert tone="info" title="Demo only">There is no backend yet, so nothing is saved.</Alert>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <PrimaryButton disabled>Disabled primary</PrimaryButton>
        <SecondaryButton disabled>Disabled secondary</SecondaryButton>
      </div>
    </>
  );
}

export function ListsDemo() {
  const [chips, setChips] = useState(["Fruits & Vegetables", "Farmart", "$5 – $20"]);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(2);
  return (
    <>
      <Label>filter-group · filter-chip · filter-chip-remove-hover · segmented-control · segmented-control-active · pagination · pagination-arrow · pagination-active</Label>
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <div className="rounded-md bg-zinc-50 p-6">
          <FilterGroup title="Categories">
            <Checkbox label="Fruits & Vegetables" count={6} defaultChecked />
            <Checkbox label="Raw Meats" count={4} />
          </FilterGroup>
          <FilterGroup title="Price">
            <div className="flex items-center gap-2">
              <TextInput placeholder="Min" aria-label="Minimum price" />
              <span className="text-zinc-300">–</span>
              <TextInput placeholder="Max" aria-label="Maximum price" />
            </div>
          </FilterGroup>
        </div>
        <div className="flex flex-col gap-6 rounded-md bg-zinc-50 p-6">
          <div className="flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <FilterChip key={c} label={c} onRemove={() => setChips(chips.filter((x) => x !== c))} />
            ))}
            {chips.length === 0 && (
              <button type="button" className="text-[11px] text-zinc-500 underline" onClick={() => setChips(["Fruits & Vegetables", "Farmart", "$5 – $20"])}>
                Reset chips
              </button>
            )}
          </div>
          <SegmentedControl
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: "grid", label: "▦ Grid" },
              { value: "list", label: "☰ List" },
            ]}
          />
          <Pagination page={page} pages={4} onChange={setPage} />
        </div>
      </div>

      <Label>product-list-item</Label>
      <div className="flex flex-col gap-px bg-zinc-100 ring-1 ring-zinc-100">
        <ProductListItem product={topSaver[1]} />
        <ProductListItem product={topSaver[3]} />
      </div>

      <Label>empty-state</Label>
      <EmptyState title="No products match" action={<PrimaryButton>Clear filters</PrimaryButton>}>
        Try removing a filter or widening the price range.
      </EmptyState>
    </>
  );
}
