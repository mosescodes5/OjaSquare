import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#167C45", fresh: "#25A765", accent: "#F4A340" },
        paper: "#FAFAF7", ink: "#202923", muted: "#7A827D",
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        pop: { "0%": { transform: "scale(0.6)" }, "60%": { transform: "scale(1.2)" }, "100%": { transform: "scale(1)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
      },
      animation: {
        // "backwards" fill: no lingering transform afterwards, so position:fixed children keep working.
        "fade-up": "fade-up .55s cubic-bezier(.22,.8,.3,1) backwards",
        "fade-in": "fade-in .3s ease-out backwards",
        pop: "pop .35s cubic-bezier(.34,1.56,.64,1)",
        float: "float 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
