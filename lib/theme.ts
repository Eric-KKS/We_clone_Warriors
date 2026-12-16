export const GAME_THEMES = {
  frontier: {
    buttons: {
      primary: "#08a5f5",
      secondary: "#41495e",
      light: "#f7f8fa",
      neutral: "#d7dbe4",
      danger: "#ff5867",
    },
    ui: {
      page: "#d6d8de",
      canvas: "#eceef2",
      panel: "#41495e",
      panelInset: "#353d52",
      text: "#171a22",
      textMuted: "#737987",
    },
  },
} as const;

export type GameThemeName = keyof typeof GAME_THEMES;