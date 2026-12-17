import preview from "../.storybook/preview";
import { useState } from "react";
import { fn } from "storybook/test";
import { PrimaryButton, SecondaryButton } from "../app/components/Button";
import Dialog from "../app/components/Dialog";

/** `dialog` with `dialog-header`, `dialog-close` and `dialog-footer`, built on the native `<dialog>`. */
const meta = preview.meta({
  title: "Overlay/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { open: false, onClose: fn(), title: "Added to cart", description: "British Beef Mince × 1" },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    const close = () => {
      setOpen(false);
      args.onClose();
    };
    return (
      <>
        <PrimaryButton onClick={() => setOpen(true)}>Open dialog</PrimaryButton>
        <Dialog
          {...args}
          open={open}
          onClose={close}
          footer={
            <>
              <SecondaryButton onClick={close}>Continue shopping</SecondaryButton>
              <PrimaryButton onClick={close}>View cart</PrimaryButton>
            </>
          }
        >
          <p className="text-sm text-zinc-600">Your cart now has 3 items.</p>
        </Dialog>
      </>
    );
  },
});

export const Default = meta.story({});
