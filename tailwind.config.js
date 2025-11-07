/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        title: ['"Josefin Sans"', 'sans-serif'],
        body: ['"Century Gothic"', '"URW Century Gothic"', 'CenturyGothic', 'Poppins', 'Arial', 'sans-serif'],
      },
      colors: { emerald:'#23423d', pink:'#eec5b9', rulegreen:'#baddcb', nailgrey:'#7c7c7c' }
    }
  },
  plugins: []
}
