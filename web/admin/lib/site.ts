/** Public marketing site that this console controls. */
export const PUBLIC_SITE_URL =
  process.env.NEXT_PUBLIC_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? 'https://verify.togttrading.com';
