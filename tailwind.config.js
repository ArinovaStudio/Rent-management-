/** @type {import('tailwindcss').Config} */
const c = (v) => `oklch(var(--${v}) / <alpha-value>)`;

module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // Preflight stays off so the older pages (login, register, KYC...) keep their current look.
  // New pages opt in to a scoped reset with the `tw` class (see globals.css).
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        background: c("background"),
        foreground: c("foreground"),
        primary: { DEFAULT: c("primary"), foreground: c("primary-foreground") },
        muted: { DEFAULT: c("muted"), foreground: c("muted-foreground") },
        destructive: c("destructive"),
        border: c("border"),
        cream: c("cream"),
        ink: { DEFAULT: c("ink"), foreground: c("ink-foreground") },
        // ---- Public site (Lovable front end) ----
        card: { DEFAULT: c("card"), foreground: c("card-foreground") },
        popover: { DEFAULT: c("popover"), foreground: c("popover-foreground") },
        secondary: { DEFAULT: c("secondary"), foreground: c("secondary-foreground") },
        accent: { DEFAULT: c("accent"), foreground: c("accent-foreground") },
        surface: c("surface"),
        mint: c("mint"),
        blush: c("blush"),
        input: c("input"),
        ring: c("ring"),
      },
      boxShadow: {
        soft: "0 30px 60px -30px oklch(0.17 0.01 160 / 0.25)",
      },
      fontFamily: {
        display: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      // Same radius scale as Najm (base 1rem)
      borderRadius: {
        sm: "0.75rem",
        md: "0.875rem",
        lg: "1rem",
        xl: "1.25rem",
        "2xl": "1.5rem",
        "3xl": "1.75rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
