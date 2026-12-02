"use client";
import { createContext, useContext } from "react";
import type { ResolvedMedia } from "@/lib/media";

const Ctx = createContext<ResolvedMedia>({ logo: null, logoHeader: null, hero: null, about: null, services: {} });
export const MediaProvider = ({ value, children }: { value: ResolvedMedia; children: React.ReactNode }) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);
export const useMedia = () => useContext(Ctx);
