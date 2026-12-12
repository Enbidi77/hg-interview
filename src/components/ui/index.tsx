import type { ReactNode } from "react";
import { Dialog } from "radix-ui";

import { Minus, Plus, X } from "lucide-react";
import { m as motion } from "motion/react";
export { Button } from "./button";
export function Sheet({
  trigger,
  title,
  children,
}: {
  trigger: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="sheet glass">
          <Dialog.Close aria-label="Đóng" className="float-right">
            <X />
          </Dialog.Close>
          <Dialog.Title>{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Quantity({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="row pill">
      <button
        aria-label="Giảm"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus />
      </button>
      <motion.b initial={{ scale: 0.7 }} animate={{ scale: 1 }} key={value}>
        {value}
      </motion.b>
      <button aria-label="Tăng" onClick={() => onChange(value + 1)}>
        <Plus />
      </button>
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="panel text-center">{children}</div>;
}
