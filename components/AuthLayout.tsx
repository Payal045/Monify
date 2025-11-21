// components/AuthLayout.tsx
"use client";
import React from "react";

export default function AuthLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-indigo-50 to-indigo-100 px-4">
      <div className="w-full max-w-md card">
        <h1 className="mb-4 text-center text-2xl font-bold text-indigo-700">{title}</h1>
        {children}
      </div>
    </div>
  );
}
