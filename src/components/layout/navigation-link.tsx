"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

// Let Next.js prefetch route shells without retaining full financial payloads.
export function NavigationLink(props: ComponentProps<typeof Link>) {
  return <Link {...props} prefetch={null} />;
}
