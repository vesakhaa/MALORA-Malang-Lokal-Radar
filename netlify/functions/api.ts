import cookieParser from "cookie-parser";
import express from "express";
import serverless from "serverless-http";
import { apiRouter } from "../../src/server/routes";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

const cspDirectives =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  res.setHeader("Content-Security-Policy", cspDirectives);
  res.setHeader(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  next();
});

app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());

// Mount on both prefixes so rewritten (/api/*) and direct (/.netlify/functions/api/*) paths resolve identically
app.use("/api", apiRouter);
app.use("/.netlify/functions/api", apiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint API tidak ditemukan." });
});

app.use(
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
        error:
          "Layanan sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.",
      });
      return;
    }
    console.error("API Error:", err);
    res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
);

export const handler = serverless(app);
