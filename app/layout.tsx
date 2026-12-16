import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { GAME_THEMES } from "@/lib/theme";
import "./globals.css";
import "./account.css";
import "./reference-theme.css";

export const metadata: Metadata = {
  title: "We Are Warriors | Hold the line",
  description: "Build your army, command the battlefield, and outlast every wave.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { buttons, ui } = GAME_THEMES.frontier;
  const themeStyle = {
    "--theme-button-primary": buttons.primary,
    "--theme-button-secondary": buttons.secondary,
    "--theme-button-light": buttons.light,
    "--theme-button-neutral": buttons.neutral,
    "--theme-button-danger": buttons.danger,
    "--theme-page": ui.page,
    "--theme-canvas": ui.canvas,
    "--theme-panel": ui.panel,
    "--theme-panel-inset": ui.panelInset,
    "--theme-text": ui.text,
    "--theme-text-muted": ui.textMuted,
    "--paper": ui.page,
    "--paper-light": ui.canvas,
    "--ink": ui.text,
    "--muted": ui.textMuted,
  } as CSSProperties;

  return <html lang="en"><body style={themeStyle}>{children}</body></html>;
}