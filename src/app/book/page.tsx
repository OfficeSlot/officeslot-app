import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import BookPageClient from "./page-client";

export const instant = false;

export default async function BookPage() {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const user = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   if (!user[0]) {
      redirect("/login");
   }

   const accountId = user[0].accountId;
   const suggestEnabled = await isFeatureEnabled(accountId, "ai_desk_suggest");

   return <BookPageClient suggestEnabled={suggestEnabled} />;
}
