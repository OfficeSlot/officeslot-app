/** Accounts store the parking module as `settings.modules.parking`; older accounts use `settings.parking`. */
export function hasParkingModule(settings: Record<string, unknown> | null | undefined): boolean {
   if (!settings) {
      return false;
   }
   const modules = settings.modules;
   if (modules && typeof modules === "object" && (modules as Record<string, unknown>).parking === true) {
      return true;
   }
   return settings.parking === true;
}
