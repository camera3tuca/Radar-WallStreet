import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  investorName: text("investor_name").notNull().default("Investidor"),
  whatsappNumber: text("whatsapp_number").notNull().default("+55 62 94263-2021"),
  swingThresholdPct: text("swing_threshold_pct").notNull().default("1.5"),
  dailyClosingTime: text("daily_closing_time").notNull().default("18:15"),
  hourlyDispatch: boolean("hourly_dispatch").notNull().default(true),
  onboarded: boolean("onboarded").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const monitoredAssets = pgTable("monitored_assets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  userUid: text("user_uid").notNull(),
  ticker: text("ticker").notNull(),
  ceilingTarget: text("ceiling_target"),
  floorStop: text("floor_stop"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  monitoredAssets: many(monitoredAssets),
}));

export const monitoredAssetsRelations = relations(
  monitoredAssets,
  ({ one }) => ({
    owner: one(users, {
      fields: [monitoredAssets.userId],
      references: [users.id],
    }),
  }),
);
