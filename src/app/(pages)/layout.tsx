import type { ReactNode } from "react";
import "./pages.css";

/**
 * Route group for /about, /services and /contact. It exists only to load the
 * styles those pages share; the URLs are unaffected and the home page never
 * loads them. Each page renders the site's own Navbar and SacredFooter
 * itself, exactly as the home page does.
 */
export default function PagesLayout({ children }: { children: ReactNode }) {
  return children;
}
