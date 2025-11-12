import { eq } from "drizzle-orm";
import { db } from "../client";
import { users, type UserRole, type UserStatus } from "../schema";

export async function getUserById(userId: string) {
   return db.query.users.findFirst({
      where: eq(users.userId, userId),
   });
}

export async function getUserByEmail(email: string) {
   return db.query.users.findFirst({
      where: eq(users.email, email),
   });
}

export async function getUsersByAccount(accountId: string) {
   return db.query.users.findMany({
      where: eq(users.accountId, accountId),
      orderBy: (users, { asc }) => [asc(users.fullName)],
   });
}

export async function createUser(data: {
   accountId: string;
   email: string;
   fullName: string;
   role?: UserRole;
   status?: UserStatus;
}) {
   const [user] = await db.insert(users).values(data).returning();
   return user;
}

export async function updateUser(
   userId: string,
   data: Partial<{
      fullName: string;
      role: UserRole;
      status: UserStatus;
   }>
) {
   const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.userId, userId))
      .returning();
   return user;
}
