const DEFAULT_ADMIN_EMAIL = "digitalden4152@gmail.com";

export function getAllowedAdminEmails(): string[] {
  const envEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS;
  if (envEmails && envEmails.trim().length > 0) {
    return envEmails
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
  }
  return [DEFAULT_ADMIN_EMAIL];
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAllowedAdminEmails().includes(email.trim().toLowerCase());
}
