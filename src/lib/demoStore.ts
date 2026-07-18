"use client";

import type { Consult } from "./types";

/**
 * Client-side demo store (localStorage).
 *
 * On Vercel, serverless instances don't share memory, so a consult created in
 * one instance can't be read back by the confirmation/dashboard render in
 * another. For a phone demo that's fatal. This keeps booked consults in the
 * browser instead: instant, reliable, and it resets clean per browser. The AI
 * intake still runs server-side; only the record cache lives here.
 *
 * (The real product would swap this for a shared datastore like Vercel KV.)
 */

const KEY = "consulthold:consults";

export function saveConsult(consult: Consult): void {
  if (typeof window === "undefined") return;
  const next = [consult, ...listConsults().filter((c) => c.id !== consult.id)];
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function listConsults(): Consult[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as Consult[];
  } catch {
    return [];
  }
}

export function getConsult(id: string): Consult | undefined {
  return listConsults().find((c) => c.id === id);
}

export function listConsultsBySlug(slug: string): Consult[] {
  return listConsults().filter((c) => c.attorneySlug === slug);
}
