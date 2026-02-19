/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                accent: '#60a5fa',
                'text-secondary': 'rgba(255, 255, 255, 0.7)',
            }
        },
    },
    plugins: [],
}
