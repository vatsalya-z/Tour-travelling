export type InternalLinkRegionId =
  | "north-india"
  | "west-central-india"
  | "south-india"
  | "east-northeast-india"
  | "by-state";

export interface DestinationOriginDef {
  name: string;
  slug: string;
  kind: "origin_city" | "origin_state";
  regionId: InternalLinkRegionId;
  connectivityMode: string;
}

export interface DestinationInternalLinkItem {
  name: string;
  slug: string;
  href: string;
  anchorText: string;
  kind: "origin_city" | "origin_state";
  regionId: InternalLinkRegionId;
  connectivityNote: string;
}

export interface DestinationInternalLinkSection {
  id: InternalLinkRegionId;
  heading: string;
  items: DestinationInternalLinkItem[];
}

export function slugifyClusterName(input: string): string {
  return (input || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Normalizes any destination name/state/slug to the exact cluster-engine destinationSlug & destinationName.
 */
export function resolveClusterDestination(
  rawNameOrState?: string | null,
  rawSlug?: string | null
): { destinationSlug: string; destinationName: string } | null {
  const combined = `${rawNameOrState || ""} ${rawSlug || ""}`.toLowerCase();
  if (!combined.trim()) return null;

  if (combined.includes("kashmir")) {
    return { destinationSlug: "kashmir", destinationName: "Kashmir" };
  }
  if (
    combined.includes("odisha") ||
    combined.includes("odissa") ||
    combined.includes("orissa")
  ) {
    return { destinationSlug: "odisha", destinationName: "Odisha" };
  }
  if (combined.includes("kerala")) {
    return { destinationSlug: "kerala", destinationName: "Kerala" };
  }
  if (combined.includes("rajasthan")) {
    return { destinationSlug: "rajasthan", destinationName: "Rajasthan" };
  }

  const cleanName = (rawNameOrState || rawSlug || "").trim();
  if (!cleanName) return null;

  return {
    destinationSlug: slugifyClusterName(rawSlug || cleanName),
    destinationName: cleanName,
  };
}

function buildOriginDefs(
  names: string[],
  kind: "origin_city" | "origin_state",
  regionId: InternalLinkRegionId,
  connectivityMode: string
): DestinationOriginDef[] {
  return names.map((name) => ({
    name,
    slug: `from-${slugifyClusterName(name)}`,
    kind,
    regionId,
    connectivityMode,
  }));
}

const NORTH_INDIA_NAMES = [
  "Delhi",
  "Gurgaon",
  "Noida",
  "Ghaziabad",
  "Faridabad",
  "Chandigarh",
  "Mohali",
  "Panchkula",
  "Amritsar",
  "Ludhiana",
  "Jalandhar",
  "Patiala",
  "Bathinda",
  "Ambala",
  "Karnal",
  "Panipat",
  "Rohtak",
  "Hisar",
  "Jammu",
  "Dehradun",
  "Haridwar",
  "Shimla",
  "Lucknow",
  "Kanpur",
  "Agra",
  "Varanasi",
  "Prayagraj",
  "Meerut",
  "Gorakhpur",
  "Bareilly",
  "Moradabad",
  "Aligarh",
];

const WEST_CENTRAL_INDIA_NAMES = [
  "Mumbai",
  "Pune",
  "Thane",
  "Navi Mumbai",
  "Nagpur",
  "Nashik",
  "Aurangabad",
  "Kolhapur",
  "Solapur",
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Rajkot",
  "Gandhinagar",
  "Bhavnagar",
  "Jaipur",
  "Jodhpur",
  "Udaipur",
  "Kota",
  "Ajmer",
  "Bikaner",
  "Alwar",
  "Goa",
  "Indore",
  "Bhopal",
  "Gwalior",
  "Jabalpur",
  "Ujjain",
  "Raipur",
  "Bilaspur",
];

const SOUTH_INDIA_NAMES = [
  "Bengaluru",
  "Mysuru",
  "Mangaluru",
  "Hubballi",
  "Belagavi",
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Salem",
  "Hyderabad",
  "Warangal",
  "Visakhapatnam",
  "Vijayawada",
  "Tirupati",
  "Kochi",
  "Thiruvananthapuram",
  "Kozhikode",
  "Thrissur",
  "Kannur",
  "Puducherry",
];

const EAST_NORTHEAST_INDIA_NAMES = [
  "Kolkata",
  "Howrah",
  "Siliguri",
  "Durgapur",
  "Bhubaneswar",
  "Cuttack",
  "Rourkela",
  "Patna",
  "Gaya",
  "Bhagalpur",
  "Muzaffarpur",
  "Ranchi",
  "Jamshedpur",
  "Dhanbad",
  "Guwahati",
  "Dibrugarh",
  "Shillong",
  "Imphal",
  "Agartala",
  "Gangtok",
];

const BY_STATE_NAMES = [
  "Haryana",
  "Uttar Pradesh",
  "Punjab",
  "Uttarakhand",
  "Maharashtra",
  "Gujarat",
  "Rajasthan",
  "Madhya Pradesh",
  "Chhattisgarh",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Andhra Pradesh",
  "Kerala",
  "West Bengal",
  "Odisha",
  "Bihar",
  "Jharkhand",
  "Assam",
];

export const ALL_ORIGIN_GROUPS: {
  id: InternalLinkRegionId;
  label: string;
  defs: DestinationOriginDef[];
}[] = [
  {
    id: "north-india",
    label: "North India",
    defs: buildOriginDefs(
      NORTH_INDIA_NAMES,
      "origin_city",
      "north-india",
      "convenient flight, express rail, and highway connections from North India"
    ),
  },
  {
    id: "west-central-india",
    label: "West & Central India",
    defs: buildOriginDefs(
      WEST_CENTRAL_INDIA_NAMES,
      "origin_city",
      "west-central-india",
      "direct and one-stop flights plus express rail connectivity from West & Central India"
    ),
  },
  {
    id: "south-india",
    label: "South India",
    defs: buildOriginDefs(
      SOUTH_INDIA_NAMES,
      "origin_city",
      "south-india",
      "frequent flights via major metro hubs and long-distance rail options from South India"
    ),
  },
  {
    id: "east-northeast-india",
    label: "East & North-East India",
    defs: buildOriginDefs(
      EAST_NORTHEAST_INDIA_NAMES,
      "origin_city",
      "east-northeast-india",
      "daily connecting flights and direct express rail links from East & North-East India"
    ),
  },
  {
    id: "by-state",
    label: "by state",
    defs: buildOriginDefs(
      BY_STATE_NAMES,
      "origin_state",
      "by-state",
      "flexible air and rail departure options across major cities in the state"
    ),
  },
];

export function getInternalLinkSectionsForDestination(
  destinationSlug: string,
  destinationName: string,
  pickupHubsLabel?: string
): DestinationInternalLinkSection[] {
  const hubs = pickupHubsLabel?.trim()
    ? `to ${pickupHubsLabel}`
    : `to ${destinationName}'s primary arrival hubs`;

  return ALL_ORIGIN_GROUPS.map((group) => ({
    id: group.id,
    heading:
      group.id === "by-state"
        ? `${destinationName} tour packages by state`
        : `${destinationName} tour packages from ${group.label}`,
    items: group.defs.map((def) => ({
      name: def.name,
      slug: def.slug,
      href: `/${destinationSlug}-tour-packages/${def.slug}`,
      anchorText: `${destinationName} Tour Packages from ${def.name}`,
      kind: def.kind,
      regionId: def.regionId,
      connectivityNote: `Travelers from ${def.name} enjoy ${def.connectivityMode} ${hubs}, with dedicated private pickup and ground transfers arranged on arrival.`,
    })),
  }));
}
