export interface Experiment {
  slug: string
  name: string
  description: string
  /** Where this experiment is deployed: its own subdomain (or localhost in dev). */
  url: string
  accent: string
}

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "example.com"
const isDev = process.env.NODE_ENV === "development"

function experimentUrl(envUrl: string | undefined, devPort: number, subdomain: string) {
  if (envUrl) return envUrl
  return isDev ? `http://localhost:${devPort}` : `https://${subdomain}.${ROOT_DOMAIN}`
}

/**
 * Every bundled experiment lives on its own subdomain and deploys independently —
 * see the root README for why. Add an entry here to link a new one from the hub.
 */
export const experiments: Experiment[] = [
  {
    slug: "stickers",
    name: "Sticker Collage",
    description: "Drop in images, style them as diecut stickers, and arrange them into a collage.",
    url: experimentUrl(process.env.NEXT_PUBLIC_STICKERS_URL, 3001, "stickers"),
    accent: "#38bdf8",
  },
]
