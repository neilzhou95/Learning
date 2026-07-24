import path from "path";
import app from "./api/index.js";

async function startServer() {
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  // Vite middleware setup for local development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(expressStaticFallback(distPath));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] App running on http://0.0.0.0:${PORT}`);
  });
}

function expressStaticFallback(distPath: string) {
  const express = require("express");
  const router = express.Router();
  router.use(express.static(distPath));
  router.get("*", (_req: any, res: any) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  return router;
}

startServer();
