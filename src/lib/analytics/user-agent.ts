export function getPlatformFromUserAgent(userAgent: string): "web" | "mobile_web" {
   const mobilePattern = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
   return mobilePattern.test(userAgent) ? "mobile_web" : "web";
}
