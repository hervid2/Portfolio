import { useEffect, useState } from "react";
import { useLanguage } from "@/hooks/useLanguage";

/**
 * Renders the site footer with copyright information.
 *
 * The year starts as the build year, so the pre-rendered HTML and the first client render
 * match, and becomes the current year after mount (OQ-004-13 (b)).
 *
 * @returns Footer element.
 */
export function Footer(): JSX.Element {
  const { dictionary } = useLanguage();
  const [year, setYear] = useState<number>(__BUILD_YEAR__);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-border-subtle py-8">
      <p className="text-center text-sm text-text-secondary">
        © {year} Hernán David Cardona. {dictionary.footer.rights}
      </p>
    </footer>
  );
}
