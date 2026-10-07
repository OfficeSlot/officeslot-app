import { requireAdmin } from "@/lib/current-user";

export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
   await requireAdmin();
   return children;
}
