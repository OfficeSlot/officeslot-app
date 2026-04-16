import { eq } from "drizzle-orm";
import { db } from "../client";
import { accounts } from "../schema";

export async function getAccountById(accountId: string) {
   return db.query.accounts.findFirst({
      where: eq(accounts.accountId, accountId),
   });
}

export async function getAccountByDomain(domain: string) {
   return db.query.accounts.findFirst({
      where: eq(accounts.domain, domain),
   });
}

export async function createAccount(data: {
   name: string;
   domain: string;
   settings?: Record<string, unknown>;
}) {
   const [account] = await db.insert(accounts).values(data).returning();
   return account;
}

export async function updateAccount(
   accountId: string,
   data: Partial<{
      name: string;
      domain: string;
      settings: Record<string, unknown>;
   }>
) {
   const [account] = await db
      .update(accounts)
      .set(data)
      .where(eq(accounts.accountId, accountId))
      .returning();
   return account;
}
