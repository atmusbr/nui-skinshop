/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  // `.static` é emitida pelo bundle original (classe morta) — mantida p/ paridade.
  safelist: ["static"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value>: o parseColor
      // do Tailwind não consegue ler o var(), então a utility base sai limpa
      // (`rgb(var(--main))`) sem a maquinaria --tw-*-opacity — idêntico ao bundle
      // original. Modificadores (`bg-from/40`) ainda funcionam via parse "loose".
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
        "accept-letter": "rgb(var(--accept-letter))",
        "accept-background": "rgb(var(--accept-background))",
        "accept-background-hover": "rgb(var(--accept-background-hover))",
        "reject-letter": "rgb(var(--reject-letter))",
        "reject-background": "rgb(var(--reject-background))",
        "reject-background-hover": "rgb(var(--reject-background-hover))",
      },
      backgroundImage: {
        // Sombra/gradiente do fundo do menu (3 camadas, igual ao original).
        default:
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 60%), linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 60%), linear-gradient(to right, rgb(var(--from) / 0.25), rgb(var(--to) / 0) 60%)",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, rgb(200 200 200), rgb(200 200 200 / 0) 75%)",
      },
      dropShadow: {
        light: "0.0625rem 0.0625rem 0.0625rem rgba(0, 0, 0, 0.3)",
      },
    },
  },
  plugins: [],
};
