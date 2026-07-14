/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#003366',
                    50: '#e6f0ff',
                    100: '#cce0ff',
                    200: '#99c2ff',
                    300: '#66a3ff',
                    400: '#3385ff',
                    500: '#0066ff',
                    600: '#00509E',
                    700: '#003366',
                    800: '#002244',
                    900: '#001122',
                },
                accent: '#00509E',
                success: '#388E3C',
                error: '#D32F2F',
                info: '#1976D2',
                border: '#DDDDDD',
                text: {
                    primary: '#333333',
                    secondary: '#555555',
                },
            },
            fontFamily: {
                sans: ['"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
