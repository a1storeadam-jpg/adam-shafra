import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { clearA1Session, clearFailedAttempts, createSessionToken, isA1AdminRequest, isRateLimited, recordFailedAttempt, setA1Session, verifyPassword } from "../a1-auth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "12mb" }));
  app.use(express.urlencoded({ limit: "12mb", extended: true }));

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });

  app.get("/api/site/session", (req, res) => {
    res.json({ authenticated: isA1AdminRequest(req) });
  });

  app.post("/api/site/login", (req, res) => {
    const ip = req.ip || "unknown";
    if (isRateLimited(ip)) {
      return res.status(429).json({ message: "تم إيقاف المحاولات مؤقتاً. حاول بعد قليل." });
    }

    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!verifyPassword(password)) {
      recordFailedAttempt(ip);
      return res.status(401).json({ message: "كلمة المرور غير صحيحة." });
    }

    clearFailedAttempts(ip);
    setA1Session(res, createSessionToken());
    return res.json({ authenticated: true });
  });

  app.post("/api/site/logout", (req, res) => {
    clearA1Session(res);
    return res.json({ authenticated: false });
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
