import { Helmet } from "react-helmet-async";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useLanguage } from "@/hooks/useLanguage";

/**
 * Renders the not-found page (FR-023, UI-09): minimal navbar, the NF-02 heading, the NF-03
 * sentence, the NF-04 link back to `/` and the footer. It has no entry animation and is kept out
 * of search results with `noindex` (plan §1.5).
 *
 * @returns The not-found page element.
 */
export default function NotFoundPage(): JSX.Element {
  const { dictionary } = useLanguage();
  const { heading, message, homeLink } = dictionary.notFound;
  const { title } = dictionary.head.notFound;

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={message} />
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen bg-surface-base text-text-primary">
        <Navbar variant="minimal" />
        <main className="mx-auto w-full max-w-3xl px-5 py-24 text-center md:px-8">
          <h1 className="section-title">{heading}</h1>
          <p className="mt-4 text-text-secondary">{message}</p>
          <a href="/" className="btn-primary mt-8">
            {homeLink}
          </a>
        </main>
        <Footer />
      </div>
    </>
  );
}
