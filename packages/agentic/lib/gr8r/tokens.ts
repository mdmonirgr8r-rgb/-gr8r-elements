/** Generated from tokens/*.json by npm run tokens. Do not edit. */
export const colors = {
  "bg": {
    "light": "#ffffff",
    "dark": "#101010"
  },
  "surface": {
    "light": "#ffffff",
    "dark": "#191919"
  },
  "raised": {
    "light": "#fafafa",
    "dark": "#151515"
  },
  "sunken": {
    "light": "#f7f7f7",
    "dark": "#121212"
  },
  "well": {
    "light": "#f1f1f0",
    "dark": "#121213"
  },
  "hover": {
    "light": "#f6f6f6",
    "dark": "#242424"
  },
  "line": {
    "light": "#eaeaea",
    "dark": "#303030"
  },
  "line-strong": {
    "light": "#d4d4d4",
    "dark": "#474747"
  },
  "ink": {
    "light": "#171717",
    "dark": "#f5f5f5"
  },
  "muted": {
    "light": "#717171",
    "dark": "#a1a1aa"
  },
  "faint": {
    "light": "#717171",
    "dark": "#96969f"
  },
  "inverse": {
    "light": "#171717",
    "dark": "#f5f5f5"
  },
  "on-inverse": {
    "light": "#ffffff",
    "dark": "#141414"
  },
  "accent": {
    "light": "#cf3417",
    "dark": "#ff5538"
  },
  "on-accent": {
    "light": "#ffffff",
    "dark": "#1a0702"
  },
  "accent-soft": {
    "light": "#fff5f2",
    "dark": "#33170f"
  },
  "focus": {
    "light": "#cf3417",
    "dark": "#ff7a5c"
  },
  "overlay": {
    "light": "#18181a66",
    "dark": "#00000099"
  },
  "idle": {
    "light": "#66666d",
    "dark": "#a0a0a8"
  },
  "idle-soft": {
    "light": "#f3f3f4",
    "dark": "#242427"
  },
  "thinking": {
    "light": "#6a45d1",
    "dark": "#b19cf5"
  },
  "thinking-soft": {
    "light": "#f3effd",
    "dark": "#241d3a"
  },
  "running": {
    "light": "#1a5fc7",
    "dark": "#7fb0f7"
  },
  "running-soft": {
    "light": "#edf4fe",
    "dark": "#13243c"
  },
  "waiting": {
    "light": "#8d5200",
    "dark": "#e9b04c"
  },
  "waiting-soft": {
    "light": "#fdf4e3",
    "dark": "#32250d"
  },
  "success": {
    "light": "#0b7049",
    "dark": "#55c79a"
  },
  "success-soft": {
    "light": "#e9f7f0",
    "dark": "#0f2b20"
  },
  "error": {
    "light": "#b8271b",
    "dark": "#f58b80"
  },
  "error-soft": {
    "light": "#fdefed",
    "dark": "#391613"
  },
  "data-1": {
    "light": "#5f57e0",
    "dark": "#857dfa"
  },
  "data-2": {
    "light": "#e0672c",
    "dark": "#e2723c"
  },
  "data-3": {
    "light": "#14907c",
    "dark": "#27a58c"
  },
  "data-4": {
    "light": "#b8860b",
    "dark": "#b98a1e"
  },
  "data-5": {
    "light": "#8a5cd6",
    "dark": "#9474e6"
  },
  "data-6": {
    "light": "#c2417c",
    "dark": "#d85a93"
  },
  "grid": {
    "light": "#ececec",
    "dark": "#262626"
  },
  "hairline": {
    "light": "#f1f1f1",
    "dark": "#242424"
  },
  "aura-1": {
    "light": "#ff8a4d",
    "dark": "#ff8a4d"
  },
  "aura-2": {
    "light": "#ffc3a0",
    "dark": "#e8946a"
  },
  "aura-3": {
    "light": "#ff9ec9",
    "dark": "#f07fb4"
  },
  "aura-4": {
    "light": "#b9a4ff",
    "dark": "#a48bff"
  },
  "aura-5": {
    "light": "#86b0ff",
    "dark": "#6f9dff"
  },
  "aura-6": {
    "light": "#7b5cf5",
    "dark": "#8f74ff"
  },
  "aura-7": {
    "light": "#8fd6bd",
    "dark": "#3fae8c"
  },
  "aura-8": {
    "light": "#c9e39a",
    "dark": "#8fb85a"
  },
  "success-bar": {
    "light": "#2f9e74",
    "dark": "#3fae83"
  },
  "error-bar": {
    "light": "#e0564a",
    "dark": "#e8685c"
  },
  "waiting-bar": {
    "light": "#c98217",
    "dark": "#d99a35"
  },
  "running-bar": {
    "light": "#4a7df0",
    "dark": "#6a97f5"
  },
  "thinking-bar": {
    "light": "#8a68ea",
    "dark": "#9c82ee"
  },
  "guest-1": {
    "light": "#f4d53a",
    "dark": "#f4d53a"
  },
  "guest-2": {
    "light": "#f48ad6",
    "dark": "#f48ad6"
  },
  "guest-3": {
    "light": "#7db6ff",
    "dark": "#7db6ff"
  },
  "canvas": {
    "light": "#e1e2e5",
    "dark": "#2b2c2f"
  }
} as const;
export const radius = {"xs":"4px","sm":"6px","md":"10px","lg":"14px","xl":"20px","full":"999px"} as const;
export const space = {"0":"0px","1":"4px","2":"8px","3":"12px","4":"16px","5":"20px","6":"24px","8":"32px","10":"40px","12":"48px","16":"64px"} as const;
export const breakpoint = {"sm":640,"md":768,"lg":1024,"xl":1280} as const;
export const duration = {"fast":120,"base":180,"slow":320,"pulse":1600} as const;
export const ease = {"out":[0.23,1,0.32,1],"in-out":[0.77,0,0.175,1],"sheet":[0.32,0.72,0,1]} as const;
export type ColorToken = keyof typeof colors;
