/**
 * The site's public origin, for the few places that need an absolute URL
 * (the root layout's metadataBase, which turns canonical and Open Graph
 * paths into full URLs). Everything else on the site links root-relative,
 * so it works unchanged on localhost and on the live domain.
 *
 * Set NEXT_PUBLIC_SITE_URL to the live origin (e.g. the Sacred Innovations
 * domain) in the deployment's environment. Without it, a Vercel deployment
 * uses its own production hostname, and local development uses the port
 * the dev server is running on.
 */
export function siteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return new URL(configured);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}
