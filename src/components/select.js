"use client";

import * as S from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { controlClass, cx } from "./ui";

// Radix does not allow an empty item value, so "" travels under this name
const NONE = "__none";

/**
 * options: [{ value, label, icon }]. Works controlled (value + onChange) or inside a
 * form (name + defaultValue). `children(selected)` replaces the look of the trigger.
 */
export function Select({ options, value, defaultValue, onChange, name, placeholder = "انتخاب کنید", className, children, disabled, ...props }) {
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = value === undefined ? inner : String(value ?? "");
  const selected = options.find((option) => String(option.value) === current);

  return (
    <S.Root
      dir="rtl"
      disabled={disabled}
      value={selected ? current || NONE : ""}
      onValueChange={(next) => {
        if (!next) return;
        const real = next === NONE ? "" : next;
        setInner(real);
        onChange?.(real);
      }}
    >
      {name && <input type="hidden" name={name} value={current} />}
      <S.Trigger className={className ?? cx(controlClass, "flex items-center gap-2 text-start")} {...props}>
        {children ? children(selected) : (
          <>
            {selected?.icon}
            <span className={cx("min-w-0 flex-1 truncate", !selected && "text-muted")}><S.Value placeholder={placeholder}>{selected?.label}</S.Value></span>
            <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
          </>
        )}
      </S.Trigger>
      <S.Portal>
        <S.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="z-[70] max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-[max(11rem,var(--radix-select-trigger-width))] overflow-hidden rounded-xl bg-surface shadow-float ring-1 ring-ink/8"
        >
          <S.Viewport className="p-1.5">
            {options.map((option) => (
              <S.Item
                key={option.value}
                value={String(option.value) || NONE}
                className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm outline-none select-none data-highlighted:bg-soft data-[state=checked]:font-bold"
              >
                {option.icon}
                <S.ItemText>{option.label}</S.ItemText>
                <S.ItemIndicator className="ms-auto ps-3"><Check className="size-4 text-accent" aria-hidden /></S.ItemIndicator>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
