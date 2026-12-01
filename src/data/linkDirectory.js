/**
 * "Explore cabs by city and route" link directory (shown above the footer).
 *
 * Built from the real page content, so every link points at a page that exists:
 *  - a new city in src/content/cityDefaults.js automatically gets its car-rental,
 *    airport and outstation-route links here;
 *  - airport links are only added for cities whose page offers an airport service;
 *  - route links open the city page at its outstation-routes board (#routes).
 */
import { CITY_CONTENT } from "../content/cityDefaults";

const cities = Object.entries(CITY_CONTENT).map(([slug, c]) => ({ slug, name: c.cityName, c }));

/** Every city now lives at /<slug>/car-rental. */
const cityHref = (slug) => `/${slug}/car-rental`;

const CITY_LINKS = [
  { name: "Bangalore", href: "/bangalore/car-rental" },
  ...cities.map(({ slug, name }) => ({ name, href: cityHref(slug) })),
];

export const LINK_GROUPS = [
  {
    id: "car-rental",
    title: "Car rental",
    icon: "car",
    kind: "cities",
    links: CITY_LINKS.map((x) => ({ label: `Car rental in ${x.name}`, href: x.href })),
  },
  {
    id: "taxi-services",
    title: "Taxi services",
    icon: "taxi",
    kind: "services",
    links: [
      { label: "Local car rental", desc: "Hourly and full-day city rides", href: "/local-car-rental", icon: "clock" },
      { label: "Airport taxi", desc: "Pickups and drops, day or night", href: "/airport-taxi", icon: "plane" },
      { label: "One-way cabs", desc: "Intercity trips without a return", href: "/one-way-cabs", icon: "route" },
      { label: "Round-trip cabs", desc: "City-to-city trips with a return", href: "/round-trip-cabs", icon: "repeat" },
      { label: "Corporate travel", desc: "Business and employee transport", href: "/services/corporate-car-rental", icon: "building" },
      { label: "Tempo Traveller hire", desc: "Family tours, pilgrimages and group trips", href: "/vehicles/tempo-traveller", icon: "bus" },
      { label: "All our vehicles", desc: "Sedans, SUVs and group vehicles", href: "/our-vehicles", icon: "car" },
    ],
  },
  {
    id: "airport-taxi",
    title: "Airport taxi",
    icon: "plane",
    kind: "cities",
    links: [
      { label: "Airport taxi booking", href: "/airport-taxi" },
      ...cities
        .filter(({ c }) => c.services?.items?.some((s) => /airport/i.test(s.title)))
        // linked only once the city has its own airport-taxi page (see withLiveRoutes)
        .map(({ name }) => ({ label: `Airport taxi in ${name}`, airportCity: name, href: null })),
    ],
  },
  {
    id: "outstation-routes",
    title: "Outstation routes",
    icon: "route",
    kind: "routes",
    sections: cities
      .filter(({ c }) => c.outstationRoutes?.routes?.length)
      .map(({ slug, name, c }) => ({
        title: name,
        // A route is only LINKED once a real page exists for it (see withLiveRoutes) —
        // until then it has no page of its own, so it isn't shown.
        links: c.outstationRoutes.routes.map((r) => {
          const dest = /^.+? to (.+?)(?:\s+Cabs?)?$/i.exec(r.label)?.[1] || r.label;
          return { label: `${name} to ${dest} cab`, from: name, to: dest, href: null };
        }),
      })),
  },
];

/* ── Route pages ───────────────────────────────────────────────────────────
   Route links point to a route's own page, created in the CMS as a service page whose
   address is "<from>-to-<to>" (optionally ending in -cab, -cabs, -taxi, -car-rental …),
   e.g. /services/mangaluru-to-bengaluru-cabs. City spellings are matched loosely
   (Bangalore = Bengaluru, Mysore = Mysuru …). Pages set to "Hidden" are never linked. */
const CITY_ALIASES = {
  bangalore: "bengaluru", mysore: "mysuru", mangalore: "mangaluru", vizag: "visakhapatnam",
  trivandrum: "thiruvananthapuram", aurangabad: "chhatrapati-sambhajinagar", bombay: "mumbai",
  madras: "chennai", calcutta: "kolkata", coorg: "kodagu", ooty: "udhagamandalam", pondicherry: "puducherry",
};
const citySlug = (name) => {
  const s = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return CITY_ALIASES[s] || s;
};
const routeKey = (from, to) => `${citySlug(from)}>${citySlug(to)}`;

/** Listed CMS pages that are a route page ("mangaluru>bengaluru") or a city airport-taxi page ("airport>pune"). */
export function routePagesIndex(allPages = {}) {
  const out = {};
  Object.entries(allPages || {}).forEach(([id, p]) => {
    if (!p || !p._service || p._content?.listing === "hidden") return;
    const slug = p._slug || id;
    const href = `/services/${slug}`;
    // "airport-taxi-in-pune", "airport-taxi-pune", "pune-airport-taxi", "pune-airport-cabs"
    const air = /^airport-(?:taxis?|cabs?)-(?:in-)?(.+)$/.exec(slug) || /^(.+?)-airport-(?:taxis?|cabs?|transfers?)$/.exec(slug);
    if (air) { out[`airport>${citySlug(air[1])}`] = { href }; return; }
    const m = /^(.+?)-to-(.+?)(?:-(?:one-way-|outstation-)?(?:cabs?|taxis?|car-rentals?|cab-service|taxi-service))?$/.exec(slug);
    if (m) out[routeKey(m[1], m[2])] = { href, label: p._label || null };
  });
  return out;
}

/** LINK_GROUPS with route links resolved to real pages; routes without a page, cities with
 *  no route pages, and an empty routes tab are left out. */
export function withLiveRoutes(groups, allPages) {
  const idx = routePagesIndex(allPages);
  const live = (l) => {
    if (l.airportCity !== undefined) { const hit = idx[`airport>${citySlug(l.airportCity)}`]; return hit ? { ...l, href: hit.href } : null; }
    return l;
  };
  return groups
    .map((g) => {
      if (g.links) { const links = g.links.map(live).filter(Boolean); return links.length ? { ...g, links } : null; }
      if (g.kind !== "routes") return g;
      const sections = g.sections
        .map((s) => ({ ...s, links: s.links.map((l) => (idx[routeKey(l.from, l.to)] ? { ...l, href: idx[routeKey(l.from, l.to)].href } : null)).filter(Boolean) }))
        .filter((s) => s.links.length);
      return sections.length ? { ...g, sections } : null;
    })
    .filter(Boolean);
}

/** Every link in a group, whether it has sub-sections or not. */
export const linksOf = (g) => g.links || g.sections.flatMap((s) => s.links);
