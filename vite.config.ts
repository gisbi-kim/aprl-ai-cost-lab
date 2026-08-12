import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/aprl-ai-cost-lab/",
  plugins: [react()],
});
