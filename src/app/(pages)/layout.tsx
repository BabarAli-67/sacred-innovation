import type { ReactNode } from "react";
import "./pages.css";
import "./guide.css";

/**
 * Route group for /about, /services, /contact, the service pages and the
 * guide pages. It exists only to load the styles those pages share; the URLs
 * are unaffected and the home page never loads them. The Navbar comes from
 * the root layout, as on every route; each page renders its own
 * SacredFooter, exactly as the home page does.
 */
export default function PagesLayout({ children }: { children: ReactNode }) {
  return children;
}
