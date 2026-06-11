import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Project page is served from https://loomery.github.io/charley-sweepstake/
export default defineConfig({
  base: "/charley-sweepstake/",
  plugins: [react()],
});
