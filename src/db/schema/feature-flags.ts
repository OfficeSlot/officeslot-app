import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";

export const featureFlags = pgTable(
   "feature_flags",
   {
      flagId: text("flag_id")
         .primaryKey()
         .$defaultFn(() => `flg_${crypto.randomUUID()}`),
      accountId: text("account_id")
         .notNull()
         .references(() => accounts.accountId, { onDelete: "cascade" }),
      flagName: text("flag_name").notNull(),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("feature_flags_account_id_idx").on(table.accountId),
      index("feature_flags_flag_name_idx").on(table.flagName),
   ],
);
