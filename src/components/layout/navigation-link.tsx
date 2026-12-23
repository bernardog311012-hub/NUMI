"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

// Prefetch the full dynamic route only after the user signals intent.
export function NavigationLink(props: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  const { onMouseEnter, onFocus, onTouchStart, ...rest } = props;

  return (
    <Link
      {...rest}
      prefetch={intent ? true : null}
      onMouseEnter={(event) => {
        setIntent(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        setIntent(true);
        onTouchStart?.(event);
      }}
    />
  );
}
