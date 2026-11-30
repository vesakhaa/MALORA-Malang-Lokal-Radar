import bcrypt from "bcryptjs";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { db } from "../db";
import {
  destinations,
  journalArticles,
  newsletterSubscribers,
  savedDestinations,
  tripPlanItems,
  tripPlans,
  users,
} from "../db/schema";
import {
  clearSessionCookie,
  hashPassword,
  optionalAuth,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  type AuthenticatedRequest,
} from "./auth";
import { buildRegionalTripRecommendation } from "./tripPlanner";

export const apiRouter = Router();

const DUMMY_PASSWORD_HASH = bcrypt.hashSync("malora-dummy-timing-guard", 10);

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.",
  },
});

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Terlalu banyak percobaan. Silakan tunggu 1 menit lalu coba lagi.",
  },
});

const newsletterLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Terlalu banyak permintaan langganan. Silakan coba lagi nanti.",
  },
});

apiRouter.use(apiLimiter);

const uuidSchema = z.string().uuid("ID tidak valid.");

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(120),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(254)
      .email("Format email tidak valid."),
    originCity: z.string().trim().max(80).optional().or(z.literal("")),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter.")
      .max(128, "Password maksimal 128 karakter.")
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).+$/,
        "Password harus mengandung kombinasi huruf dan angka."
      ),
    confirmPassword: z.string().max(128).optional(),
  })
  .refine(
    (data) =>
      data.confirmPassword === undefined ||
      data.password === data.confirmPassword,
    {
      message: "Konfirmasi password tidak cocok.",
      path: ["confirmPassword"],
    }
  );

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi.").max(128),
  rememberMe: z.boolean().optional().default(true),
});

const recommendSchema = z.object({
  destinationSlugs: z
    .array(z.string().trim().min(1).max(100))
    .min(1, "Pilih minimal 1 destinasi.")
    .max(16, "Maksimal 16 destinasi dalam satu rencana."),
  durationDays: z.number().int().min(1).max(7).default(3),
  adultCount: z.number().int().min(1).max(30).default(2),
  childCount: z.number().int().min(0).max(30).default(0),
});

const createTripSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  startDate: z.string().max(40).optional().nullable(),
  durationDays: z.number().int().min(1).max(7).default(3),
  adultCount: z.number().int().min(1).max(30).default(2),
  childCount: z.number().int().min(0).max(30).default(0),
  budgetTier: z.string().trim().min(2).max(60).default("Rp 750.000 – Rp 1.500.000"),
  destinationSlugs: z
    .array(z.string().trim().min(1).max(100))
    .min(1, "Pilih minimal 1 destinasi.")
    .max(16, "Maksimal 16 destinasi dalam satu rencana."),
});

const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .email("Format email tidak valid."),
});

// ==================== HEALTH ====================
apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true, service: "malora-api" });
});

// ==================== AUTH ====================
apiRouter.post("/auth/register", authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid.",
    });
    return;
  }

  const { fullName, email, originCity, password } = parsed.data;

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email));

  if (existing.length > 0) {
    res
      .status(409)
      .json({ error: "Email sudah terdaftar, silakan masuk ke akunmu." });
    return;
  }

  const passwordHash = await hashPassword(password);
  const [created] = await db
    .insert(users)
    .values({
      fullName,
      email,
      passwordHash,
      originCity: originCity || null,
      role: "traveler",
    })
    .returning({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      originCity: users.originCity,
      role: users.role,
      createdAt: users.createdAt,
    });

  const token = await signSessionToken(
    {
      userId: created.id,
      email: created.email,
      fullName: created.fullName,
      role: created.role,
    },
    true
  );
  setSessionCookie(res, token, true);

  res.status(201).json({ user: created });
});

apiRouter.post("/auth/login", authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Email atau password tidak valid.",
    });
    return;
  }

  const { email, password, rememberMe } = parsed.data;
  const [user] = await db.select().from(users).where(eq(users.email, email));

  if (!user) {
    await verifyPassword(password, DUMMY_PASSWORD_HASH);
    res.status(401).json({ error: "Email atau password salah." });
    return;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Email atau password salah." });
    return;
  }

  const token = await signSessionToken(
    {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
    rememberMe
  );
  setSessionCookie(res, token, rememberMe);

  res.json({
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      originCity: user.originCity,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
});

apiRouter.post("/auth/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

apiRouter.get("/auth/me", optionalAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.auth) {
    res.json({ user: null });
    return;
  }
  const [user] = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      originCity: users.originCity,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, req.auth.userId));

  res.json({ user: user || null });
});

// ==================== DESTINATIONS ====================
apiRouter.get("/destinations", async (req, res) => {
  const q =
    typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
  const category =
    typeof req.query.category === "string" ? req.query.category.trim().slice(0, 60) : "";
  const region =
    typeof req.query.region === "string" ? req.query.region.trim().slice(0, 40) : "";
  const featured = req.query.featured === "true";

  const conditions = [];
  if (category && category !== "Semua") {
    conditions.push(eq(destinations.category, category));
  }
  if (region) {
    conditions.push(eq(destinations.region, region));
  }
  if (featured) {
    conditions.push(eq(destinations.isFeatured, true));
  }
  if (q) {
    const escapedQ = q.replace(/[%_\\]/g, "\\$&");
    const pattern = `%${escapedQ}%`;
    conditions.push(
      or(
        ilike(destinations.name, pattern),
        ilike(destinations.shortDesc, pattern),
        ilike(destinations.regionLabel, pattern),
        ilike(destinations.category, pattern)
      )
    );
  }

  const rows =
    conditions.length > 0
      ? await db
          .select()
          .from(destinations)
          .where(and(...conditions))
          .orderBy(desc(destinations.isFeatured), desc(destinations.rating))
      : await db
          .select()
          .from(destinations)
          .orderBy(desc(destinations.isFeatured), desc(destinations.rating));

  res.json({ destinations: rows });
});

apiRouter.get("/destinations/:slug", async (req, res) => {
  const { slug } = req.params;
  const [destination] = await db
    .select()
    .from(destinations)
    .where(eq(destinations.slug, slug));

  if (!destination) {
    res.status(404).json({ error: "Destinasi tidak ditemukan." });
    return;
  }

  const allOthers = await db
    .select()
    .from(destinations)
    .orderBy(desc(destinations.isFeatured), desc(destinations.rating));

  const related = allOthers.filter((d) => d.slug !== slug).slice(0, 3);

  res.json({ destination, related });
});

// ==================== TRIP PLANNER & MY TRIPS ====================
apiRouter.post("/trips/recommend", async (req, res) => {
  const parsed = recommendSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Input rencana trip tidak valid.",
    });
    return;
  }

  const { destinationSlugs, durationDays, adultCount, childCount } = parsed.data;
  const selected = await db
    .select()
    .from(destinations)
    .where(inArray(destinations.slug, destinationSlugs));

  if (selected.length === 0) {
    res.status(404).json({ error: "Destinasi yang dipilih tidak ditemukan." });
    return;
  }

  const recommendation = buildRegionalTripRecommendation(
    selected,
    durationDays,
    adultCount,
    childCount
  );

  res.json({ recommendation });
});

apiRouter.get("/trips", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const plans = await db
    .select()
    .from(tripPlans)
    .where(eq(tripPlans.userId, userId))
    .orderBy(desc(tripPlans.createdAt));

  if (plans.length === 0) {
    res.json({ trips: [] });
    return;
  }

  const planIds = plans.map((p) => p.id);
  const items = await db
    .select({
      id: tripPlanItems.id,
      tripPlanId: tripPlanItems.tripPlanId,
      dayNumber: tripPlanItems.dayNumber,
      sortOrder: tripPlanItems.sortOrder,
      notes: tripPlanItems.notes,
      destinationId: destinations.id,
      slug: destinations.slug,
      name: destinations.name,
      category: destinations.category,
      region: destinations.region,
      regionLabel: destinations.regionLabel,
      ticketPriceMin: destinations.ticketPriceMin,
      parkingFee: destinations.parkingFee,
      galleryUrls: destinations.galleryUrls,
    })
    .from(tripPlanItems)
    .innerJoin(destinations, eq(tripPlanItems.destinationId, destinations.id))
    .where(inArray(tripPlanItems.tripPlanId, planIds));

  const itemsByPlan = new Map<string, typeof items>();
  for (const item of items) {
    const list = itemsByPlan.get(item.tripPlanId) ?? [];
    list.push(item);
    itemsByPlan.set(item.tripPlanId, list);
  }

  const enriched = plans.map((plan) => ({
    ...plan,
    items: (itemsByPlan.get(plan.id) ?? []).sort((a, b) =>
      a.dayNumber !== b.dayNumber ? a.dayNumber - b.dayNumber : a.sortOrder - b.sortOrder
    ),
  }));

  res.json({ trips: enriched });
});

apiRouter.post("/trips", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = createTripSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Data rencana trip tidak valid.",
    });
    return;
  }

  const {
    title,
    startDate,
    durationDays,
    adultCount,
    childCount,
    budgetTier,
    destinationSlugs,
  } = parsed.data;

  const selected = await db
    .select()
    .from(destinations)
    .where(inArray(destinations.slug, destinationSlugs));

  if (selected.length === 0) {
    res.status(404).json({ error: "Destinasi yang dipilih tidak ditemukan." });
    return;
  }

  const recommendation = buildRegionalTripRecommendation(
    selected,
    durationDays,
    adultCount,
    childCount
  );

  const computedTitle =
    title && title.length > 0
      ? title
      : `Trip Malang Raya ${durationDays} Hari (${selected.length} Destinasi)`;

  const [createdPlan] = await db
    .insert(tripPlans)
    .values({
      userId: req.auth!.userId,
      title: computedTitle,
      startDate: startDate && startDate.length > 0 ? startDate : null,
      durationDays: recommendation.durationDays,
      adultCount,
      childCount,
      budgetTier,
      estimatedTotalIdr: recommendation.estimatedTotalIdr,
    })
    .returning();

  await db.insert(tripPlanItems).values(
    recommendation.items.map((item) => ({
      tripPlanId: createdPlan.id,
      destinationId: item.destinationId,
      dayNumber: item.dayNumber,
      sortOrder: item.sortOrder,
      notes: item.notes,
    }))
  );

  res.status(201).json({
    trip: {
      ...createdPlan,
      items: recommendation.items,
      routeSummary: recommendation.routeSummary,
    },
  });
});

apiRouter.delete("/trips/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsedId = uuidSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    res.status(400).json({ error: "ID tidak valid." });
    return;
  }
  const tripId = parsedId.data;
  const deleted = await db
    .delete(tripPlans)
    .where(and(eq(tripPlans.id, tripId), eq(tripPlans.userId, req.auth!.userId)))
    .returning({ id: tripPlans.id });

  if (deleted.length === 0) {
    res.status(404).json({ error: "Rencana perjalanan tidak ditemukan." });
    return;
  }

  res.json({ ok: true, id: tripId });
});

// ==================== BOOKMARKS ====================
apiRouter.get("/bookmarks", requireAuth, async (req: AuthenticatedRequest, res) => {
  const rows = await db
    .select({
      destination: destinations,
      savedAt: savedDestinations.createdAt,
    })
    .from(savedDestinations)
    .innerJoin(destinations, eq(savedDestinations.destinationId, destinations.id))
    .where(eq(savedDestinations.userId, req.auth!.userId))
    .orderBy(desc(savedDestinations.createdAt));

  res.json({
    bookmarks: rows.map((r) => ({ ...r.destination, savedAt: r.savedAt })),
  });
});

apiRouter.post(
  "/bookmarks/:destinationId",
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    const parsedId = uuidSchema.safeParse(req.params.destinationId);
    if (!parsedId.success) {
      res.status(400).json({ error: "ID tidak valid." });
      return;
    }
    const destinationId = parsedId.data;
    const userId = req.auth!.userId;

    const [dest] = await db
      .select({ id: destinations.id })
      .from(destinations)
      .where(eq(destinations.id, destinationId));

    if (!dest) {
      res.status(404).json({ error: "Destinasi tidak ditemukan." });
      return;
    }

    const existing = await db
      .select()
      .from(savedDestinations)
      .where(
        and(
          eq(savedDestinations.userId, userId),
          eq(savedDestinations.destinationId, destinationId)
        )
      );

    if (existing.length > 0) {
      await db
        .delete(savedDestinations)
        .where(
          and(
            eq(savedDestinations.userId, userId),
            eq(savedDestinations.destinationId, destinationId)
          )
        );
      res.json({ saved: false, destinationId });
      return;
    }

    await db
      .insert(savedDestinations)
      .values({ userId, destinationId })
      .onConflictDoNothing();

    res.status(201).json({ saved: true, destinationId });
  }
);

// ==================== JOURNAL & NEWSLETTER ====================
apiRouter.get("/journal", async (req, res) => {
  const category =
    typeof req.query.category === "string" ? req.query.category.trim() : "";

  const articles =
    category && category !== "Semua"
      ? await db
          .select()
          .from(journalArticles)
          .where(eq(journalArticles.category, category))
          .orderBy(desc(journalArticles.isEditorPick), desc(journalArticles.publishedAt))
      : await db
          .select()
          .from(journalArticles)
          .orderBy(desc(journalArticles.isEditorPick), desc(journalArticles.publishedAt));

  res.json({ articles });
});

apiRouter.get("/journal/:slug", async (req, res) => {
  const { slug } = req.params;
  const [article] = await db
    .select()
    .from(journalArticles)
    .where(eq(journalArticles.slug, slug));

  if (!article) {
    res.status(404).json({ error: "Artikel journal tidak ditemukan." });
    return;
  }

  res.json({ article });
});

apiRouter.post("/newsletter", newsletterLimiter, async (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Format email tidak valid.",
    });
    return;
  }

  const { email } = parsed.data;
  const existing = await db
    .select()
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, email));

  if (existing.length > 0) {
    res.json({
      ok: true,
      alreadySubscribed: true,
      message: "Email kamu sudah terdaftar di Malora Journal mingguan.",
    });
    return;
  }

  await db.insert(newsletterSubscribers).values({ email });
  res.status(201).json({
    ok: true,
    alreadySubscribed: false,
    message: "Berhasil berlangganan panduan wisata Malang Raya!",
  });
});
