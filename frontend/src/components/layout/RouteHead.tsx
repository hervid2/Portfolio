import { Helmet } from "react-helmet-async";
import { HERO_NAME } from "@/components/sections/HeroIntro";
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  OG_LOCALE,
  OG_TYPE,
  TWITTER_CARD,
  toAbsoluteUrl
} from "@/data/linkPreview";
import {
  ROUTES,
  isShareableRoute,
  type AppRoute,
  type AppRouteId,
  type ShareableRoute
} from "@/data/routes";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";

/** Props of {@link RouteHead}. */
interface RouteHeadProps {
  /** The route whose head metadata is rendered. */
  routeId: AppRouteId;
}

/**
 * Builds the `og:*` property / content pairs of a shareable route. Values are EN (ASM-005-01)
 * and URLs are absolute on the canonical origin, never from `window.location` (CL-17).
 *
 * @param route - The shareable route.
 * @returns The Open Graph pairs, in the AC-005-02 order.
 */
function buildOpenGraph(route: ShareableRoute): Array<[string, string]> {
  const { title, description } = enDictionary.head[route.id];
  return [
    ["og:title", title],
    ["og:description", description],
    ["og:url", toAbsoluteUrl(route.path)],
    ["og:type", OG_TYPE],
    ["og:site_name", HERO_NAME],
    ["og:locale", OG_LOCALE],
    ["og:image", toAbsoluteUrl(route.preview.imagePath)],
    ["og:image:alt", route.preview.imageAlt],
    ["og:image:width", String(OG_IMAGE_WIDTH)],
    ["og:image:height", String(OG_IMAGE_HEIGHT)]
  ];
}

/**
 * Builds the link-preview tags of a shareable route: canonical link, Open Graph properties and
 * `twitter:card` (CL-12: `property` for `og:*`, `name` for `twitter:*`).
 *
 * @param route - The shareable route.
 * @returns The tags as keyed elements; Helmet flattens arrays, not fragments.
 */
function buildPreviewTags(route: ShareableRoute): JSX.Element[] {
  return [
    <link key="canonical" rel="canonical" href={toAbsoluteUrl(route.path)} />,
    ...buildOpenGraph(route).map(([property, content]) => (
      <meta key={property} property={property} content={content} />
    )),
    <meta key="twitter:card" name="twitter:card" content={TWITTER_CARD} />
  ];
}

/**
 * Finds a route-table entry by id.
 *
 * @param routeId - The route id.
 * @returns The route entry.
 * @throws Error when the id is not in the route table.
 */
function findRoute(routeId: AppRouteId): AppRoute {
  const route = ROUTES.find((entry) => entry.id === routeId);
  if (!route) throw new Error(`Unknown route ${routeId}`);
  return route;
}

/**
 * Renders the head metadata of a route (spec 005, plan §1.2): `<title>` and meta description in
 * the active language; for a shareable route the EN link-preview tags; for an unlisted route
 * (the 404 page) `noindex` and no preview tag.
 *
 * @param props - Component props.
 * @param props.routeId - The route whose head metadata is rendered.
 * @returns The Helmet element with the route's head tags.
 */
export function RouteHead({ routeId }: RouteHeadProps): JSX.Element {
  const { dictionary } = useLanguage();
  const { title, description } = dictionary.head[routeId];
  const route = findRoute(routeId);

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {isShareableRoute(route) ? buildPreviewTags(route) : <meta name="robots" content="noindex" />}
    </Helmet>
  );
}
