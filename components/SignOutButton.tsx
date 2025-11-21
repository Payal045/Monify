"use client";
import { signOut } from "next-auth/react";
import React from "react";

export default function SignOutButton() {
  return (
    <button
      onClick={() =>
        signOut({
          callbackUrl: "/login",
        })
      }
      style={{ padding: "8px 12px", borderRadius: 6 }}
    >
      Sign out
    </button>
  );
}
