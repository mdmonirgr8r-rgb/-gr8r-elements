/** Generated from tokens/*.json by npm run tokens. Do not edit. */
export const colors = {
  "bg": {
    "light": "#ffffff",
    "dark": "#101010"
  },
  "surface": {
    "light": "#ffffff",
    "dark": "#1b1b1b"
  },
  "raised": {
    "light": "#fafafa",
    "dark": "#151515"
  },
  "sunken": {
    "light": "#f5f5f5",
    "dark": "#0b0b0b"
  },
  "hover": {
    "light": "#f3f3f3",
    "dark": "#262626"
  },
  "line": {
    "light": "#e8e8e8",
    "dark": "#303030"
  },
  "line-strong": {
    "light": "#cfcfcf",
    "dark": "#474747"
  },
  "ink": {
    "light": "#171717",
    "dark": "#f5f5f5"
  },
  "muted": {
    "light": "#5f5f5f",
    "dark": "#a1a1aa"
  },
  "faint": {
    "light": "#6b6b6b",
    "dark": "#8f8f99"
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
    "light": "#d02b06",
    "dark": "#ff5a3a"
  },
  "on-accent": {
    "light": "#ffffff",
    "dark": "#1a0702"
  },
  "accent-soft": {
    "light": "#fff1ec",
    "dark": "#33170f"
  },
  "focus": {
    "light": "#d02b06",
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
    "light": "#2a6fdb",
    "dark": "#4f8ff0"
  },
  "data-2": {
    "light": "#d9480f",
    "dark": "#e2622c"
  },
  "data-3": {
    "light": "#12866a",
    "dark": "#1fa07f"
  },
  "data-4": {
    "light": "#b8860b",
    "dark": "#b98a1e"
  },
  "data-5": {
    "light": "#7a4fd0",
    "dark": "#9474e6"
  },
  "data-6": {
    "light": "#c2417c",
    "dark": "#d85a93"
  },
  "grid": {
    "light": "#ececec",
    "dark": "#262626"
  }
} as const;
export const radius = {"xs":"4px","sm":"6px","md":"8px","lg":"12px","xl":"16px","full":"999px"} as const;
export const space = {"0":"0px","1":"4px","2":"8px","3":"12px","4":"16px","5":"20px","6":"24px","8":"32px","10":"40px","12":"48px","16":"64px"} as const;
export const breakpoint = {"sm":640,"md":768,"lg":1024,"xl":1280} as const;
export const duration = {"fast":120,"base":180,"slow":320,"pulse":1600} as const;
export const ease = {"out":[0.23,1,0.32,1],"in-out":[0.77,0,0.175,1],"sheet":[0.32,0.72,0,1]} as const;
export type ColorToken = keyof typeof colors;
