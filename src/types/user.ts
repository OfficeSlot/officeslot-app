import type { users, UserRole, UserStatus } from "@/db/schema";

export type User = typeof users.$inferSelect;
export type { UserRole, UserStatus };
