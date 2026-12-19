"use client";

import { useEffect, useRef } from "react";

interface EditableTextProps {
  value: string;
  onChange: (next: string) => void;
  tag?: "span" | "p" | "h1" | "h2" | "h3" | "div";
  className?: string;
  placeholder?: string;
  dataTestId?: string;
}

export function EditableText({
  value,
  onChange,
  tag = "span",
  className = "",
  placeholder = "...",
  dataTestId,
}: EditableTextProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (ref.current && document.activeElement !== ref.current) {
      ref.current.textContent = value;
    }
  }, [value]);

  const handleBlur = () => {
    const next = ref.current?.textContent ?? "";
    if (next !== value) {
      onChange(next);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" && tag !== "p" && tag !== "div") {
      e.preventDefault();
      e.currentTarget.blur();
    }
    if (e.key === "Escape") {
      if (ref.current) ref.current.textContent = value;
      e.currentTarget.blur();
    }
  };

  const sharedProps = {
    contentEditable: true,
    suppressContentEditableWarning: true,
    spellCheck: false,
    "data-testid": dataTestId,
    "data-placeholder": placeholder,
    className: `sc-editable ${className}`,
    onBlur: handleBlur,
    onKeyDown: handleKeyDown,
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation();
    },
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      // Allow text selection without initiating block drag
      e.stopPropagation();
    },
  };

  if (tag === "h1") {
    return (
      <h1
        {...sharedProps}
        ref={(el) => {
          ref.current = el;
        }}
      >
        {value}
      </h1>
    );
  }
  if (tag === "h2") {
    return (
      <h2
        {...sharedProps}
        ref={(el) => {
          ref.current = el;
        }}
      >
        {value}
      </h2>
    );
  }
  if (tag === "h3") {
    return (
      <h3
        {...sharedProps}
        ref={(el) => {
          ref.current = el;
        }}
      >
        {value}
      </h3>
    );
  }
  if (tag === "p") {
    return (
      <p
        {...sharedProps}
        ref={(el) => {
          ref.current = el;
        }}
      >
        {value}
      </p>
    );
  }
  if (tag === "div") {
    return (
      <div
        {...sharedProps}
        ref={(el) => {
          ref.current = el;
        }}
      >
        {value}
      </div>
    );
  }
  return (
    <span
      {...sharedProps}
      ref={(el) => {
        ref.current = el;
      }}
    >
      {value}
    </span>
  );
}
