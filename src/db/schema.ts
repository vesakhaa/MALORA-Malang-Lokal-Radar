import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export interface DestinationHighlight {
  title: string;
  description: string;
}

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: varchar("full_name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  originCity: varchar("origin_city", { length: 80 }),
  role: varchar("role", { length: 20 }).notNull().default("traveler"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const destinations = pgTable("destinations", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 150 }).notNull(),
  category: varchar("category", { length: 60 }).notNull(),
  region: varchar("region", { length: 40 }).notNull(),
  regionLabel: varchar("region_label", { length: 120 }).notNull(),
  shortDesc: text("short_desc").notNull(),
  fullDesc: text("full_desc").notNull(),
  ticketPriceMin: integer("ticket_price_min").notNull(),
  ticketPriceMax: integer("ticket_price_max").notNull(),
  parkingFee: integer("parking_fee").notNull().default(15000),
  rating: numeric("rating", { precision: 2, scale: 1 }).notNull().default("4.8"),
  reviewCount: integer("review_count").notNull().default(0),
  openHours: varchar("open_hours", { length: 80 }).notNull(),
  bestTimeNote: varchar("best_time_note", { length: 160 }).notNull(),
  travelTimeFromCenter: varchar("travel_time_from_center", { length: 120 }).notNull(),
  facilities: jsonb("facilities").$type<string[]>().notNull(),
  highlights: jsonb("highlights").$type<DestinationHighlight[]>().notNull(),
  galleryUrls: jsonb("gallery_urls").$type<string[]>().notNull(),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tripPlans = pgTable("trip_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 160 }).notNull(),
  startDate: date("start_date"),
  durationDays: integer("duration_days").notNull(),
  adultCount: integer("adult_count").notNull().default(2),
  childCount: integer("child_count").notNull().default(0),
  budgetTier: varchar("budget_tier", { length: 60 }).notNull(),
  estimatedTotalIdr: integer("estimated_total_idr").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tripPlanItems = pgTable("trip_plan_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  tripPlanId: uuid("trip_plan_id")
    .notNull()
    .references(() => tripPlans.id, { onDelete: "cascade" }),
  destinationId: uuid("destination_id")
    .notNull()
    .references(() => destinations.id, { onDelete: "restrict" }),
  dayNumber: integer("day_number").notNull(),
  sortOrder: integer("sort_order").notNull(),
  notes: text("notes"),
});

export const savedDestinations = pgTable(
  "saved_destinations",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    destinationId: uuid("destination_id")
      .notNull()
      .references(() => destinations.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.destinationId] })]
);

export const journalArticles = pgTable("journal_articles", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  category: varchar("category", { length: 60 }).notNull(),
  excerpt: text("excerpt").notNull(),
  contentMd: text("content_md").notNull(),
  coverImageUrl: text("cover_image_url").notNull(),
  authorName: varchar("author_name", { length: 100 }).notNull(),
  readMinutes: integer("read_minutes").notNull().default(5),
  isEditorPick: boolean("is_editor_pick").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  subscribedAt: timestamp("subscribed_at", { withTimezone: true }).notNull().defaultNow(),
});
