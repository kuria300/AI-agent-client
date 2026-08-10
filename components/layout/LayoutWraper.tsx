"use client"

import Applayout from "@/context/Applayout";
import AppShell from "./AppShell";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {

    return (
    <Applayout>
      <AppShell>
        {children}
      </AppShell>
    </Applayout>
  );

}