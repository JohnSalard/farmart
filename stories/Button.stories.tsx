import preview from "../.storybook/preview";
import { fn } from "storybook/test";
import { PrimaryButton, SecondaryButton, categoryButtonClass, heroButtonClass } from "../app/components/Button";

/** `button-primary` / `button-secondary` / `button-hero` / `button-category` from DESIGN.md. */
const meta = preview.meta({
  title: "Actions/Button",
  component: PrimaryButton,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { children: "Add To Cart", onClick: fn() },
});

export const Primary = meta.story({});
export const PrimaryBlock = meta.story({ args: { block: true }, parameters: { layout: "padded" } });
export const Disabled = meta.story({ args: { disabled: true } });
export const Secondary = meta.story({ render: (args) => <SecondaryButton {...args}>Cancel</SecondaryButton> });
export const Hero = meta.story({
  render: () => (
    <span className="rounded bg-slate-200 p-4">
      <a href="#" className={heroButtonClass}>Shop Now</a>
    </span>
  ),
});
export const Category = meta.story({ render: () => <a href="#" className={categoryButtonClass}>☰ Shop by category</a> });
