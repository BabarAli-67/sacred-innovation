/**
 * Stock placeholders already in the repo (public/images/CREDITS.md), mapped
 * to the services and values on the new pages by what each photo shows.
 * The hero frames are not used: the person in them belongs to the home page.
 * Replace with Sacred Innovations' own project photography before launch.
 */
export type Photo = { src: string; alt: string };

export const photos = {
  kitchen: { src: "/images/services/kitchen.jpg", alt: "A finished kitchen remodel with an island and fitted cabinetry." },
  bathroom: { src: "/images/services/bathroom.jpg", alt: "A finished bathroom remodel with a freestanding tub and tiled wall." },
  surfaces: { src: "/images/services/surfaces.jpg", alt: "A roller applying fresh paint to a prepared wall." },
  cabinetry: { src: "/images/services/cabinetry.jpg", alt: "Custom built-in shelving fitted into a living space." },
  outdoor: { src: "/images/services/outdoor.jpg", alt: "The exterior of a home with landscaped outdoor living space." },
  handyman: { src: "/images/services/handyman.jpg", alt: "A tradesperson carrying out a repair to a fixture." },
  planning: { src: "/images/why/planning.jpg", alt: "Drawing up plans and measurements before work begins." },
  floor: { src: "/images/why/care.jpg", alt: "A clean, prepared room with a new wood floor and the work area clear." },
  completed: { src: "/images/why/completed.jpg", alt: "A completed living space with fitted joinery and finished walls." },
  luxuryHome: {
    src: "/images/why/luxury-home.jpg",
    alt: "A finished modern custom home at dusk: dark timber cladding and white render, warm light through tall glazing, a covered deck and a lawn.",
  },
  darkKitchen: { src: "/images/cost/prepare.jpg", alt: "A kitchen with dark cabinetry, open shelving and a wood floor." },
  dusk: { src: "/images/cost/comparing.jpg", alt: "A two-storey house exterior lit up at dusk." },
  islandKitchen: {
    src: "/service-area-kitchen.webp",
    alt: "A finished kitchen with a timber island, brass pendants and black-framed windows.",
  },
} satisfies Record<string, Photo>;

/** One photo per service on /services, in document order (1–10). */
export const servicePhotos: Photo[] = [
  photos.kitchen,
  photos.bathroom,
  photos.floor,
  photos.surfaces,
  photos.cabinetry,
  photos.completed,
  photos.outdoor,
  photos.handyman,
  photos.dusk,
  photos.planning,
];
