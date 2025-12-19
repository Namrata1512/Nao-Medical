import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                // Adding clinical brand colors for Nao Medical
                medical: {
                    blue: "#2563eb",
                    slate: "#f8fafc",
                },
            },
        },
    },
    plugins: [],
};

export default config;