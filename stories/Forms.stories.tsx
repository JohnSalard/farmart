import preview from "../.storybook/preview";
import { useState } from "react";
import { AffixInput, Checkbox, Field, FormSection, Select, TextInput, Textarea } from "../app/components/Form";
import QuantityStepper from "../app/components/QuantityStepper";
import TilePicker from "../app/components/TilePicker";

/** `field-label` / `field-hint` / `field-error`, `input`, `select`, `textarea`, `checkbox`, `form-section`, `tile-picker`, `quantity-stepper`. */
const meta = preview.meta({
  title: "Forms/Field",
  component: Field,
  tags: ["autodocs"],
  args: { id: "name", label: "Product name", hint: "Shown on cards and the detail page.", required: true, children: null },
  render: (args) => (
    <div className="max-w-sm">
      <Field {...args}>
        <TextInput id={args.id} placeholder="British Beef Mince" invalid={!!args.error} />
      </Field>
    </div>
  ),
});

export const WithHint = meta.story({});
export const WithError = meta.story({ args: { error: "Name is required." } });
export const Controls = meta.story({
  render: () => (
    <FormSection title="Pricing & stock" description="Set an original price above the price to show a sale pill.">
      <Field id="price" label="Price" required>
        <AffixInput id="price" prefix="$" defaultValue="12.70" />
      </Field>
      <Field id="category" label="Category">
        <Select id="category" defaultValue="Raw Meats">
          <option>Raw Meats</option>
          <option>Fruits & Vegetables</option>
        </Select>
      </Field>
      <Field id="desc" label="Description" hint="0 / 300" className="sm:col-span-2">
        <Textarea id="desc" />
      </Field>
      <Checkbox label="Fruits & Vegetables" count={6} defaultChecked />
    </FormSection>
  ),
});
export const Tiles = meta.story({
  render: function Render() {
    const [bg, setBg] = useState("bg-orange-50");
    return (
      <TilePicker
        id="bg"
        label="Tile color"
        value={bg}
        onChange={setBg}
        options={["bg-orange-50", "bg-emerald-50", "bg-sky-50", "bg-rose-50"].map((c) => ({ value: c, label: c, className: c }))}
      />
    );
  },
});
export const Stepper = meta.story({
  render: function Render() {
    const [n, setN] = useState(1);
    return (
      <div className="flex items-center gap-6">
        <QuantityStepper value={n} onChange={setN} />
        <QuantityStepper value={n} onChange={setN} size="md" />
      </div>
    );
  },
});
