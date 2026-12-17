import preview from "../.storybook/preview";
import Alert from "../app/components/Alert";
import { PrimaryButton } from "../app/components/Button";
import EmptyState from "../app/components/EmptyState";

/** `alert-error` / `alert-success` / `alert-info` and `empty-state`. */
const meta = preview.meta({
  title: "Feedback/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: { title: "Product saved", children: "This demo does not persist anything." },
  argTypes: { tone: { control: "inline-radio", options: ["info", "success", "error"] } },
});

export const Info = meta.story({ args: { tone: "info", title: "Fields marked * are required" } });
export const Success = meta.story({ args: { tone: "success" } });
export const ErrorTone = meta.story({ args: { tone: "error", title: "Please fix 2 fields", children: "Name is required. Price must be above 0." } });
export const Empty = meta.story({
  render: () => (
    <EmptyState title="No products match" action={<PrimaryButton>Clear filters</PrimaryButton>}>
      Try removing a filter or widening the price range.
    </EmptyState>
  ),
});
