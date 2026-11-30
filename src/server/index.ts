import dotenv from "dotenv";
dotenv.config({ override: true });
import cookieParser from "cookie-parser";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { apiRouter } from "./routes";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
const isProd =
  process.argv.includes("--prod") || process.env.NODE_ENV === "production";

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.disable("x-powered-by");
  if (isProd || process.env.TRUST_PROXY === "1") {
    app.set("trust proxy", 1);
  }

  const cspDirectives = isProd
    ? "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    : "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' ws: wss:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()"
    );
    res.setHeader("Content-Security-Policy", cspDirectives);
    if (isProd) {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    }
    next();
  });

  app.use(express.json({ limit: "32kb" }));
  app.use(cookieParser());

  // Sajikan aset foto lokal dari public/images
  app.use("/images", express.static(path.join(rootDir, "public/images")));

  // API Routes
  app.use("/api", apiRouter);
  app.use("/api/{*splat}", (_req, res) => {
    res.status(404).json({ error: "Endpoint API tidak ditemukan." });
  });

  // API Error Handler (sanitasi detail internal di production)
  app.use(
    "/api",
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const apiErr = err as { code?: string; status?: number; type?: string };
      if (apiErr?.type === "entity.too.large" || apiErr?.status === 413) {
        res.status(413).json({ error: "Ukuran payload terlalu besar." });
        return;
      }
      if (apiErr?.type === "entity.parse.failed" || apiErr?.status === 400) {
        res.status(400).json({ error: "Format JSON tidak valid." });
        return;
      }
      if (apiErr?.code === "28P01" || apiErr?.code === "28000") {
        console.error("Database auth error:", apiErr.code);
        res.status(503).json({
          error: isProd
            ? "Layanan sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi."
            : "Koneksi database gagal: perbarui DATABASE_URL terbaru di file .env.",
        });
        return;
      }
      console.error("API Error:", err);
      res.status(500).json({ error: "Terjadi kesalahan pada server." });
    }
  );

  if (isProd) {
    const clientDist = path.join(rootDir, "dist/client");
    app.use(express.static(clientDist));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(clientDist, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      root: rootDir,
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    app.use("/{*splat}", async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const templatePath = path.join(rootDir, "index.html");
        let template = fs.readFileSync(templatePath, "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(port, () => {
    console.log(`MALORA server berjalan di http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Gagal menjalankan server MALORA:", err);
  process.exit(1);
});
