import React from "react";
import { Navbar } from "./Navbar";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="bg-primary text-primary-foreground py-12 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="font-serif text-lg mb-2">Bridge to Purpose Foundation</p>
          <p className="text-sm text-primary-foreground/70">Building Bridges. Restoring Lives. Creating Purpose.</p>
        </div>
      </footer>
    </div>
  );
}
