export interface KashmirInternalLinkItem {
  name: string;
  slug: string;
  href: string;
  anchorText: string;
  kind: "origin_city" | "origin_state" | "duration" | "destination_city";
  regionId:
    | "by-days"
    | "by-destination"
    | "north-india"
    | "west-central-india"
    | "south-india"
    | "east-northeast-india"
    | "by-state";
  connectivityNote: string;
}

export interface KashmirInternalLinkSection {
  id: KashmirInternalLinkItem["regionId"];
  heading: string;
  items: KashmirInternalLinkItem[];
}

interface RawLinkDef {
  name: string;
  connectivityNote: string;
}

function toOriginSlug(name: string): string {
  return `from-${name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")}`;
}

function buildItems(
  defs: RawLinkDef[],
  kind: KashmirInternalLinkItem["kind"],
  regionId: KashmirInternalLinkItem["regionId"]
): KashmirInternalLinkItem[] {
  return defs.map((def) => {
    const slug = toOriginSlug(def.name);
    return {
      name: def.name,
      slug,
      href: `/kashmir-tour-packages/${slug}`,
      anchorText: `Kashmir Tour Packages from ${def.name}`,
      kind,
      regionId,
      connectivityNote: def.connectivityNote,
    };
  });
}

const NORTH_INDIA_CITIES: RawLinkDef[] = [
  {
    name: "Delhi",
    connectivityNote:
      "Direct daily flights from Indira Gandhi International Airport (DEL) to Srinagar (SXR) in ~1 hr 25 mins, plus overnight trains and Volvo buses to Jammu Tawi (IXJ).",
  },
  {
    name: "Gurgaon",
    connectivityNote:
      "Convenient access via Delhi IGI Airport (DEL) for direct 90-minute flights to Srinagar (SXR) or overnight rail departures from New Delhi / Gurgaon to Jammu Tawi.",
  },
  {
    name: "Noida",
    connectivityNote:
      "Seamless departures via Delhi IGI Airport (DEL) with multiple daily flights to Srinagar (SXR), or overnight train connections to Jammu Tawi Railway Station (IXJ).",
  },
  {
    name: "Ghaziabad",
    connectivityNote:
      "Quick access to Delhi IGI Airport (DEL) for direct flights to Srinagar (SXR) and direct rail connectivity from Ghaziabad Junction to Jammu Tawi (IXJ).",
  },
  {
    name: "Faridabad",
    connectivityNote:
      "Easy connections via Delhi IGI Airport (DEL) to Srinagar (SXR) or direct express trains from Faridabad / New Delhi to Jammu Tawi Railway Station (IXJ).",
  },
  {
    name: "Chandigarh",
    connectivityNote:
      "Direct flights from Chandigarh Airport (IXC) to Srinagar (SXR) and Jammu (IXJ), or scenic overnight road and rail journeys to Jammu Tawi.",
  },
  {
    name: "Mohali",
    connectivityNote:
      "Direct flights from Shaheed Bhagat Singh International Airport (IXC) in Mohali to Srinagar (SXR) and Jammu (IXJ), plus convenient highway/rail links.",
  },
  {
    name: "Panchkula",
    connectivityNote:
      "Fast departures via Chandigarh Airport (IXC) to Srinagar (SXR) or direct trains from Chandigarh / Ambala to Jammu Tawi Railway Station (IXJ).",
  },
  {
    name: "Amritsar",
    connectivityNote:
      "Short flights from Sri Guru Ram Dass Jee International Airport (ATQ) to Srinagar (SXR) and quick 4–5 hour road or train connections to Jammu Tawi (IXJ).",
  },
  {
    name: "Ludhiana",
    connectivityNote:
      "Direct express trains from Ludhiana Junction to Jammu Tawi (IXJ) in ~4.5 hours, or convenient flights to Srinagar (SXR) via Chandigarh/Amritsar.",
  },
  {
    name: "Jalandhar",
    connectivityNote:
      "Frequent trains and highway coaches from Jalandhar to Jammu Tawi (IXJ) in under 4 hours, or short flights from Amritsar (ATQ) to Srinagar (SXR).",
  },
  {
    name: "Patiala",
    connectivityNote:
      "Easy rail connections via Ambala/Ludhiana to Jammu Tawi (IXJ) or direct flights from nearby Chandigarh Airport (IXC) to Srinagar (SXR).",
  },
  {
    name: "Bathinda",
    connectivityNote:
      "Direct overnight trains from Bathinda Junction to Jammu Tawi (IXJ) or convenient flight connections to Srinagar (SXR) via Chandigarh/Delhi.",
  },
  {
    name: "Ambala",
    connectivityNote:
      "Major rail hub with direct Vande Bharat and express trains from Ambala Cantt to Jammu Tawi (IXJ), plus flights from Chandigarh (IXC) to Srinagar (SXR).",
  },
  {
    name: "Karnal",
    connectivityNote:
      "Direct rail and highway access along NH-44 to Jammu Tawi (IXJ), or short transfer to Delhi/Chandigarh airports for direct Srinagar (SXR) flights.",
  },
  {
    name: "Panipat",
    connectivityNote:
      "Direct trains from Panipat Junction to Jammu Tawi (IXJ) along the Delhi–Jammu rail corridor, or quick access to Delhi IGI Airport for Srinagar flights.",
  },
  {
    name: "Rohtak",
    connectivityNote:
      "Convenient rail and highway links to Jammu Tawi (IXJ) or fast access to Delhi IGI Airport (DEL) for direct flights to Srinagar (SXR).",
  },
  {
    name: "Hisar",
    connectivityNote:
      "Rail connections to Jammu Tawi (IXJ) via Ludhiana/Bathinda, or convenient flights to Srinagar (SXR) via Delhi IGI Airport (DEL).",
  },
  {
    name: "Jammu",
    connectivityNote:
      "Direct pickup from Jammu Tawi Railway Station and Jammu Airport (IXJ) with scenic private cab transfers into Srinagar, Gulmarg, Sonamarg, and Pahalgam.",
  },
  {
    name: "Dehradun",
    connectivityNote:
      "Flights from Jolly Grant Airport (DED) to Srinagar (SXR) via Delhi, or overnight trains from Dehradun/Haridwar to Jammu Tawi (IXJ).",
  },
  {
    name: "Haridwar",
    connectivityNote:
      "Direct overnight trains from Haridwar Junction to Jammu Tawi (IXJ) and convenient flight options via Dehradun (DED) or Delhi (DEL) to Srinagar (SXR).",
  },
  {
    name: "Shimla",
    connectivityNote:
      "Easy road transfer to Chandigarh Airport (IXC) for flights to Srinagar (SXR) or train connections from Kalka/Chandigarh to Jammu Tawi (IXJ).",
  },
  {
    name: "Lucknow",
    connectivityNote:
      "Convenient flights from Chaudhary Charan Singh Airport (LKO) to Srinagar (SXR) via Delhi, plus direct overnight trains from Lucknow to Jammu Tawi (IXJ).",
  },
  {
    name: "Kanpur",
    connectivityNote:
      "Direct trains from Kanpur Central to Jammu Tawi (IXJ) or fast flight connections to Srinagar (SXR) via Lucknow (LKO) and Delhi (DEL).",
  },
  {
    name: "Agra",
    connectivityNote:
      "Direct trains from Agra Cantt to Jammu Tawi (IXJ) and quick expressway access to Delhi IGI Airport (DEL) for direct Srinagar (SXR) flights.",
  },
  {
    name: "Varanasi",
    connectivityNote:
      "One-stop flights from Lal Bahadur Shastri Airport (VNS) to Srinagar (SXR) and direct express trains from Varanasi Junction to Jammu Tawi (IXJ).",
  },
  {
    name: "Prayagraj",
    connectivityNote:
      "Direct trains from Prayagraj Junction to Jammu Tawi (IXJ) and convenient flight connections to Srinagar (SXR) via Delhi.",
  },
  {
    name: "Meerut",
    connectivityNote:
      "Direct rail connectivity to Jammu Tawi (IXJ) and rapid access to Delhi IGI Airport (DEL) for multiple daily flights to Srinagar (SXR).",
  },
  {
    name: "Gorakhpur",
    connectivityNote:
      "Direct express trains from Gorakhpur Junction to Jammu Tawi (IXJ) and connecting flights from Gorakhpur Airport (GOP) to Srinagar (SXR) via Delhi.",
  },
  {
    name: "Bareilly",
    connectivityNote:
      "Direct overnight trains from Bareilly Junction to Jammu Tawi (IXJ) and flight connections via Delhi IGI Airport (DEL) to Srinagar (SXR).",
  },
  {
    name: "Moradabad",
    connectivityNote:
      "Frequent direct trains from Moradabad Junction to Jammu Tawi (IXJ) or easy highway/rail access to Delhi IGI Airport for Srinagar (SXR) flights.",
  },
  {
    name: "Aligarh",
    connectivityNote:
      "Convenient train connections via Delhi/Ghaziabad to Jammu Tawi (IXJ) and quick access to Delhi IGI Airport (DEL) for direct Srinagar flights.",
  },
];

const WEST_CENTRAL_INDIA_CITIES: RawLinkDef[] = [
  {
    name: "Mumbai",
    connectivityNote:
      "Direct daily flights from Chhatrapati Shivaji Maharaj International Airport (BOM) to Srinagar (SXR) in ~2 hrs 45 mins, plus express trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Pune",
    connectivityNote:
      "Convenient flights from Pune Airport (PNQ) to Srinagar (SXR) via Delhi/Mumbai, or direct rail connections from Pune Junction to Jammu Tawi (IXJ).",
  },
  {
    name: "Thane",
    connectivityNote:
      "Seamless departures via Mumbai Airport (BOM) with direct daily flights to Srinagar (SXR) and express rail links to Jammu Tawi (IXJ).",
  },
  {
    name: "Navi Mumbai",
    connectivityNote:
      "Quick access to Mumbai Airport (BOM) for direct flights to Srinagar (SXR) and convenient rail departures from Panvel/LTT to Jammu Tawi.",
  },
  {
    name: "Nagpur",
    connectivityNote:
      "Connecting flights from Dr. Babasaheb Ambedkar International Airport (NAG) to Srinagar (SXR) via Delhi/Mumbai, plus direct trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Nashik",
    connectivityNote:
      "Convenient flights via Mumbai (BOM) or Nashik (ISK) to Srinagar (SXR), and rail connectivity via Manmad/Mumbai to Jammu Tawi (IXJ).",
  },
  {
    name: "Aurangabad",
    connectivityNote:
      "Connecting flights from Aurangabad Airport (IXU) to Srinagar (SXR) via Delhi or Mumbai, with private airport pickup on arrival in Kashmir.",
  },
  {
    name: "Kolhapur",
    connectivityNote:
      "Flight connections via Pune (PNQ) or Mumbai (BOM) to Srinagar (SXR), plus rail links connecting to Jammu Tawi (IXJ).",
  },
  {
    name: "Solapur",
    connectivityNote:
      "Convenient travel via Pune (PNQ) or Hyderabad (HYD) airports for flights to Srinagar (SXR), or rail connections to Jammu Tawi (IXJ).",
  },
  {
    name: "Ahmedabad",
    connectivityNote:
      "Direct and one-stop flights from Sardar Vallabhbhai Patel Airport (AMD) to Srinagar (SXR), plus direct trains from Ahmedabad to Jammu Tawi (IXJ).",
  },
  {
    name: "Surat",
    connectivityNote:
      "Connecting flights from Surat Airport (STV) to Srinagar (SXR) via Delhi, and direct express trains from Surat to Jammu Tawi (IXJ).",
  },
  {
    name: "Vadodara",
    connectivityNote:
      "Flights from Vadodara Airport (BDQ) to Srinagar (SXR) via Delhi/Mumbai and direct trains from Vadodara Junction to Jammu Tawi (IXJ).",
  },
  {
    name: "Rajkot",
    connectivityNote:
      "Connecting flights from Rajkot Airport (HSR) to Srinagar (SXR) via Delhi/Mumbai, or direct rail links from Saurashtra to Jammu Tawi (IXJ).",
  },
  {
    name: "Gandhinagar",
    connectivityNote:
      "Minutes from Ahmedabad International Airport (AMD) for direct/connecting flights to Srinagar (SXR) and express trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Bhavnagar",
    connectivityNote:
      "Flight connections via Ahmedabad (AMD) or Mumbai (BOM) to Srinagar (SXR), plus rail connectivity to Jammu Tawi Railway Station (IXJ).",
  },
  {
    name: "Jaipur",
    connectivityNote:
      "Direct and one-stop flights from Jaipur International Airport (JAI) to Srinagar (SXR) and direct trains from Jaipur to Jammu Tawi (IXJ).",
  },
  {
    name: "Jodhpur",
    connectivityNote:
      "Connecting flights from Jodhpur Airport (JDH) to Srinagar (SXR) via Delhi and direct overnight trains from Jodhpur to Jammu Tawi (IXJ).",
  },
  {
    name: "Udaipur",
    connectivityNote:
      "Convenient flights from Maharana Pratap Airport (UDR) to Srinagar (SXR) via Delhi/Jaipur and rail connections to Jammu Tawi (IXJ).",
  },
  {
    name: "Kota",
    connectivityNote:
      "Direct superfast trains from Kota Junction to Jammu Tawi (IXJ) and convenient flight options via Jaipur (JAI) or Delhi (DEL) to Srinagar (SXR).",
  },
  {
    name: "Ajmer",
    connectivityNote:
      "Direct trains from Ajmer Junction to Jammu Tawi (IXJ) and easy airport access via Jaipur (JAI) for flights to Srinagar (SXR).",
  },
  {
    name: "Bikaner",
    connectivityNote:
      "Overnight rail connections from Bikaner Junction to Jammu Tawi (IXJ) and connecting flights via Delhi (DEL) or Jaipur (JAI) to Srinagar (SXR).",
  },
  {
    name: "Alwar",
    connectivityNote:
      "Direct trains from Alwar to Jammu Tawi (IXJ) and fast access to Delhi IGI Airport (DEL) for direct flights to Srinagar (SXR).",
  },
  {
    name: "Goa",
    connectivityNote:
      "Connecting flights from Goa (GOI / GOX) to Srinagar (SXR) via Mumbai or Delhi with seamless Srinagar Airport pickup on arrival.",
  },
  {
    name: "Indore",
    connectivityNote:
      "Convenient flights from Devi Ahilya Bai Holkar Airport (IDR) to Srinagar (SXR) via Delhi and direct express trains from Indore to Jammu Tawi (IXJ).",
  },
  {
    name: "Bhopal",
    connectivityNote:
      "Flights from Raja Bhoj Airport (BHO) to Srinagar (SXR) via Delhi and direct trains from Bhopal/Rani Kamalapati to Jammu Tawi (IXJ).",
  },
  {
    name: "Gwalior",
    connectivityNote:
      "Direct express trains from Gwalior Junction to Jammu Tawi (IXJ) and flights from Gwalior (GWL) or Delhi (DEL) to Srinagar (SXR).",
  },
  {
    name: "Jabalpur",
    connectivityNote:
      "Connecting flights from Jabalpur Airport (JLR) to Srinagar (SXR) via Delhi and direct trains from Jabalpur to Jammu Tawi (IXJ).",
  },
  {
    name: "Ujjain",
    connectivityNote:
      "Direct trains from Ujjain Junction to Jammu Tawi (IXJ) and quick access to Indore Airport (IDR) for flights to Srinagar (SXR).",
  },
  {
    name: "Raipur",
    connectivityNote:
      "Connecting flights from Swami Vivekananda Airport (RPR) to Srinagar (SXR) via Delhi with dedicated Srinagar Airport pickup.",
  },
  {
    name: "Bilaspur",
    connectivityNote:
      "Convenient rail and road access to Raipur Airport (RPR) for flights to Srinagar (SXR) via Delhi, or express rail connections north.",
  },
];

const SOUTH_INDIA_CITIES: RawLinkDef[] = [
  {
    name: "Bengaluru",
    connectivityNote:
      "Direct and one-stop flights from Kempegowda International Airport (BLR) to Srinagar (SXR) with immediate private cab pickup on arrival.",
  },
  {
    name: "Mysuru",
    connectivityNote:
      "Easy road/rail transfer to Bengaluru Airport (BLR) or flights from Mysuru (MYQ) for fast connections to Srinagar (SXR).",
  },
  {
    name: "Mangaluru",
    connectivityNote:
      "Connecting flights from Mangalore International Airport (IXE) to Srinagar (SXR) via Bengaluru, Mumbai, or Delhi.",
  },
  {
    name: "Hubballi",
    connectivityNote:
      "Flights from Hubballi Airport (HBX) to Srinagar (SXR) via Bengaluru, Mumbai, or Delhi with full Kashmir ground transfers.",
  },
  {
    name: "Belagavi",
    connectivityNote:
      "Convenient flights from Belagavi Airport (IXG) to Srinagar (SXR) via Bengaluru or Delhi for a smooth Kashmir holiday.",
  },
  {
    name: "Chennai",
    connectivityNote:
      "Frequent flights from Chennai International Airport (MAA) to Srinagar (SXR) via Delhi/Mumbai/Bengaluru, plus long-distance trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Coimbatore",
    connectivityNote:
      "Connecting flights from Coimbatore International Airport (CJB) to Srinagar (SXR) via Delhi, Mumbai, or Bengaluru.",
  },
  {
    name: "Madurai",
    connectivityNote:
      "One-stop flights from Madurai Airport (IXM) to Srinagar (SXR) via Chennai, Bengaluru, or Delhi with airport pickup in Kashmir.",
  },
  {
    name: "Tiruchirappalli",
    connectivityNote:
      "Convenient flights from Tiruchirappalli Airport (TRZ) to Srinagar (SXR) via Chennai or Bengaluru.",
  },
  {
    name: "Salem",
    connectivityNote:
      "Easy connections via Bengaluru (BLR) or Coimbatore (CJB) airports for daily flights to Srinagar (SXR).",
  },
  {
    name: "Hyderabad",
    connectivityNote:
      "Direct and one-stop flights from Rajiv Gandhi International Airport (HYD) to Srinagar (SXR), plus direct trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Warangal",
    connectivityNote:
      "Quick access to Hyderabad Airport (HYD) for flights to Srinagar (SXR) and direct rail connections along the north-south corridor to Jammu Tawi.",
  },
  {
    name: "Visakhapatnam",
    connectivityNote:
      "Connecting flights from Visakhapatnam Airport (VTZ) to Srinagar (SXR) via Delhi or Hyderabad.",
  },
  {
    name: "Vijayawada",
    connectivityNote:
      "Flights from Vijayawada Airport (VGA) to Srinagar (SXR) via Delhi or Hyderabad, plus direct rail connections to Jammu Tawi (IXJ).",
  },
  {
    name: "Tirupati",
    connectivityNote:
      "Connecting flights from Tirupati Airport (TIR) to Srinagar (SXR) via Hyderabad, Bengaluru, or Delhi.",
  },
  {
    name: "Kochi",
    connectivityNote:
      "Frequent flights from Cochin International Airport (COK) to Srinagar (SXR) via Delhi, Mumbai, or Bengaluru.",
  },
  {
    name: "Thiruvananthapuram",
    connectivityNote:
      "Connecting flights from Trivandrum International Airport (TRV) to Srinagar (SXR) via Delhi, Mumbai, or Bengaluru.",
  },
  {
    name: "Kozhikode",
    connectivityNote:
      "Convenient flights from Calicut International Airport (CCJ) to Srinagar (SXR) via Delhi, Mumbai, or Bengaluru.",
  },
  {
    name: "Thrissur",
    connectivityNote:
      "Short 1-hour transfer to Cochin International Airport (COK) for daily flights to Srinagar (SXR) via major metros.",
  },
  {
    name: "Kannur",
    connectivityNote:
      "Connecting flights from Kannur International Airport (CNN) to Srinagar (SXR) via Delhi, Bengaluru, or Mumbai.",
  },
  {
    name: "Puducherry",
    connectivityNote:
      "Easy access via Chennai International Airport (MAA) for daily flights to Srinagar (SXR) with full Srinagar Airport pickup.",
  },
];

const EAST_NORTHEAST_INDIA_CITIES: RawLinkDef[] = [
  {
    name: "Kolkata",
    connectivityNote:
      "Direct and one-stop flights from Netaji Subhas Chandra Bose International Airport (CCU) to Srinagar (SXR), plus direct express trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Howrah",
    connectivityNote:
      "Direct superfast trains from Howrah Junction to Jammu Tawi (IXJ) and quick access to Kolkata Airport (CCU) for Srinagar (SXR) flights.",
  },
  {
    name: "Siliguri",
    connectivityNote:
      "Convenient flights from Bagdogra Airport (IXB) to Srinagar (SXR) via Delhi/Kolkata and direct rail links from New Jalpaiguri to Jammu Tawi (IXJ).",
  },
  {
    name: "Durgapur",
    connectivityNote:
      "Flights from Kazi Nazrul Islam Airport (RDP) or Kolkata (CCU) to Srinagar (SXR) via Delhi, plus direct trains from Durgapur to Jammu Tawi.",
  },
  {
    name: "Bhubaneswar",
    connectivityNote:
      "Convenient flights from Biju Patnaik International Airport (BBI) to Srinagar (SXR) via Delhi/Kolkata with private Srinagar Airport pickup.",
  },
  {
    name: "Cuttack",
    connectivityNote:
      "Quick 45-minute transfer to Bhubaneswar Airport (BBI) for daily flights to Srinagar (SXR) via Delhi or Kolkata.",
  },
  {
    name: "Rourkela",
    connectivityNote:
      "Rail and air connections via Bhubaneswar (BBI), Ranchi (IXR), or Kolkata (CCU) to Srinagar (SXR) and Jammu Tawi (IXJ).",
  },
  {
    name: "Patna",
    connectivityNote:
      "Convenient flights from Jay Prakash Narayan Airport (PAT) to Srinagar (SXR) via Delhi, plus direct trains from Patna Junction to Jammu Tawi (IXJ).",
  },
  {
    name: "Gaya",
    connectivityNote:
      "Direct trains from Gaya Junction to Jammu Tawi (IXJ) and connecting flights via Patna (PAT) or Delhi (DEL) to Srinagar (SXR).",
  },
  {
    name: "Bhagalpur",
    connectivityNote:
      "Express rail links to Jammu Tawi (IXJ) and connecting flights via Patna (PAT) or Kolkata (CCU) to Srinagar (SXR).",
  },
  {
    name: "Muzaffarpur",
    connectivityNote:
      "Direct trains from Muzaffarpur Junction to Jammu Tawi (IXJ) and quick access to Patna Airport (PAT) for flights to Srinagar (SXR).",
  },
  {
    name: "Ranchi",
    connectivityNote:
      "Connecting flights from Birsa Munda Airport (IXR) to Srinagar (SXR) via Delhi/Kolkata and rail links to Jammu Tawi (IXJ).",
  },
  {
    name: "Jamshedpur",
    connectivityNote:
      "Easy access via Ranchi (IXR) or Kolkata (CCU) airports for flights to Srinagar (SXR) and direct rail connections to Jammu Tawi (IXJ).",
  },
  {
    name: "Dhanbad",
    connectivityNote:
      "Direct trains from Dhanbad Junction to Jammu Tawi (IXJ) and convenient flights via Kolkata (CCU) or Ranchi (IXR) to Srinagar (SXR).",
  },
  {
    name: "Guwahati",
    connectivityNote:
      "Connecting flights from Lokpriya Gopinath Bordoloi Airport (GAU) to Srinagar (SXR) via Delhi/Kolkata and direct rail links to Jammu Tawi (IXJ).",
  },
  {
    name: "Dibrugarh",
    connectivityNote:
      "Flights from Dibrugarh Airport (DIB) to Srinagar (SXR) via Delhi or Guwahati with seamless airport pickup in Kashmir.",
  },
  {
    name: "Shillong",
    connectivityNote:
      "Convenient road transfer to Guwahati Airport (GAU) or flights from Shillong (SHL) for connections to Srinagar (SXR) via Delhi.",
  },
  {
    name: "Imphal",
    connectivityNote:
      "Connecting flights from Bir Tikendrajit International Airport (IMF) to Srinagar (SXR) via Delhi or Kolkata.",
  },
  {
    name: "Agartala",
    connectivityNote:
      "Flights from Maharaja Bir Bikram Airport (IXA) to Srinagar (SXR) via Delhi or Kolkata with full Kashmir transfers on arrival.",
  },
  {
    name: "Gangtok",
    connectivityNote:
      "Scenic transfer to Bagdogra Airport (IXB) or Pakyong for connecting flights to Srinagar (SXR) via Delhi or Kolkata.",
  },
];

const BY_STATE_LIST: RawLinkDef[] = [
  {
    name: "Haryana",
    connectivityNote:
      "Travelers across Gurgaon, Faridabad, Ambala, Karnal, Panipat, Rohtak, and Hisar enjoy fast flights from Delhi/Chandigarh to Srinagar (SXR) and direct trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Uttar Pradesh",
    connectivityNote:
      "Well-connected from Lucknow, Noida, Ghaziabad, Kanpur, Agra, Varanasi, Prayagraj, and Meerut via Delhi (DEL) and Lucknow (LKO) flights to Srinagar (SXR) and direct Jammu Tawi trains.",
  },
  {
    name: "Punjab",
    connectivityNote:
      "Seamless departures from Chandigarh, Mohali, Amritsar, Ludhiana, Jalandhar, Patiala, and Bathinda via direct flights to Srinagar (SXR) or short train/road journeys to Jammu Tawi (IXJ).",
  },
  {
    name: "Uttarakhand",
    connectivityNote:
      "Convenient connections from Dehradun and Haridwar via Jolly Grant Airport (DED) / Delhi (DEL) to Srinagar (SXR) and overnight trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Maharashtra",
    connectivityNote:
      "Direct daily flights from Mumbai (BOM) and connecting flights from Pune, Nagpur, Nashik, Aurangabad, and Kolhapur to Srinagar (SXR), plus express trains to Jammu Tawi.",
  },
  {
    name: "Gujarat",
    connectivityNote:
      "Flights from Ahmedabad, Surat, Vadodara, and Rajkot to Srinagar (SXR), alongside direct express rail connectivity to Jammu Tawi Railway Station (IXJ).",
  },
  {
    name: "Rajasthan",
    connectivityNote:
      "Easy departures from Jaipur, Jodhpur, Udaipur, Kota, Ajmer, and Bikaner with flights to Srinagar (SXR) and direct trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Madhya Pradesh",
    connectivityNote:
      "Connecting flights from Indore, Bhopal, Gwalior, and Jabalpur to Srinagar (SXR) via Delhi, plus direct superfast trains to Jammu Tawi (IXJ).",
  },
  {
    name: "Chhattisgarh",
    connectivityNote:
      "Smooth flight connections from Raipur Airport (RPR) to Srinagar (SXR) via Delhi for travelers across Raipur, Bilaspur, and Durg-Bhilai.",
  },
  {
    name: "Karnataka",
    connectivityNote:
      "Direct and connecting flights from Bengaluru (BLR), Mysuru, Mangaluru, Hubballi, and Belagavi to Srinagar (SXR) with dedicated Kashmir airport pickup.",
  },
  {
    name: "Tamil Nadu",
    connectivityNote:
      "Frequent flights from Chennai (MAA), Coimbatore, Madurai, and Tiruchirappalli to Srinagar (SXR) via major hubs, plus direct north-bound rail links.",
  },
  {
    name: "Telangana",
    connectivityNote:
      "Direct and one-stop flights from Hyderabad Airport (HYD) to Srinagar (SXR) and direct express trains from Secunderabad/Warangal to Jammu Tawi (IXJ).",
  },
  {
    name: "Andhra Pradesh",
    connectivityNote:
      "Convenient flights from Visakhapatnam (VTZ), Vijayawada (VGA), and Tirupati (TIR) to Srinagar (SXR) via Delhi or Hyderabad.",
  },
  {
    name: "Kerala",
    connectivityNote:
      "Daily flight connections from Kochi (COK), Thiruvananthapuram (TRV), Kozhikode (CCJ), and Kannur (CNN) to Srinagar (SXR) via Delhi, Mumbai, or Bengaluru.",
  },
  {
    name: "West Bengal",
    connectivityNote:
      "Direct and connecting flights from Kolkata (CCU), Bagdogra (IXB), and Durgapur (RDP) to Srinagar (SXR), plus iconic express trains from Howrah to Jammu Tawi (IXJ).",
  },
  {
    name: "Odisha",
    connectivityNote:
      "Connecting flights from Bhubaneswar (BBI) to Srinagar (SXR) via Delhi or Kolkata for travelers across Bhubaneswar, Cuttack, Puri, and Rourkela.",
  },
  {
    name: "Bihar",
    connectivityNote:
      "Flights from Patna (PAT) to Srinagar (SXR) via Delhi and direct trains from Patna, Gaya, Muzaffarpur, and Bhagalpur to Jammu Tawi (IXJ).",
  },
  {
    name: "Jharkhand",
    connectivityNote:
      "Convenient flights from Ranchi (IXR) and Kolkata (CCU) to Srinagar (SXR), plus direct rail connections from Dhanbad and Tatanagar to Jammu Tawi.",
  },
  {
    name: "Assam",
    connectivityNote:
      "Connecting flights from Guwahati (GAU) and Dibrugarh (DIB) to Srinagar (SXR) via Delhi or Kolkata with complete ground support on arrival.",
  },
];

const BY_DAYS_LIST: {
  name: string;
  slug: string;
  anchorText: string;
  connectivityNote: string;
}[] = [
  {
    name: "3 Nights 4 Days",
    slug: "3-nights-4-days",
    anchorText: "Kashmir 3 Nights 4 Days Package",
    connectivityNote:
      "Ideal short Kashmir getaway covering Srinagar Dal Lake houseboat, Shikara ride, and day trips to Gulmarg or Pahalgam.",
  },
  {
    name: "4 Nights 5 Days",
    slug: "4-nights-5-days",
    anchorText: "Kashmir 4 Nights 5 Days Package",
    connectivityNote:
      "Our most popular 4N/5D Kashmir Paradise itinerary covering Srinagar, Gulmarg Gondola, Sonamarg Thajiwas Glacier, and Pahalgam.",
  },
  {
    name: "5 Nights 6 Days",
    slug: "5-nights-6-days",
    anchorText: "Kashmir 5 Nights 6 Days Package",
    connectivityNote:
      "Complete 5N/6D Kashmir valley circuit with comfortable pacing across Srinagar, Gulmarg, Pahalgam, and Sonamarg (available from Jammu or Srinagar).",
  },
  {
    name: "6 Nights 7 Days",
    slug: "6-nights-7-days",
    anchorText: "Kashmir 6 Nights 7 Days Package",
    connectivityNote:
      "Extended 6N/7D Grand Kashmir Discovery covering Srinagar, Gulmarg, Pahalgam, Sonamarg, and offbeat Doodhpathri meadows.",
  },
  {
    name: "7 Nights 8 Days",
    slug: "7-nights-8-days",
    anchorText: "Kashmir 7 Nights 8 Days Package",
    connectivityNote:
      "Leisurely week-long Kashmir holiday with extra nights in Pahalgam and Gulmarg plus offbeat valley excursions.",
  },
  {
    name: "10 Days Tour",
    slug: "10-days-tour-package",
    anchorText: "Kashmir 10 Days Tour Package",
    connectivityNote:
      "In-depth 10-day Kashmir itinerary combining Srinagar, Gulmarg, Sonamarg, Pahalgam, Doodhpathri, and Yusmarg with private transfers.",
  },
  {
    name: "15 Days Tour",
    slug: "15-days-tour-package",
    anchorText: "Kashmir 15 Days Tour Package",
    connectivityNote:
      "Grand 15-day Himalayan explorer covering the complete Kashmir valley, offbeat meadows, and extended mountain stays.",
  },
  {
    name: "Weekend Getaway",
    slug: "weekend-getaway",
    anchorText: "Kashmir Weekend Getaway Package",
    connectivityNote:
      "Quick 3–5 day Kashmir escape designed around weekend flights into Srinagar Airport (SXR) with Dal Lake houseboat and Gulmarg.",
  },
  {
    name: "Trip Cost for 7 Days",
    slug: "trip-cost-for-7-days",
    anchorText: "Kashmir Trip Cost for 7 Days",
    connectivityNote:
      "Transparent 6N/7D Kashmir package pricing starting from ₹16,500 per person with deluxe hotels, MAP meals, and private cab.",
  },
];

const BY_DESTINATION_LIST: {
  name: string;
  slug: string;
  anchorText: string;
  connectivityNote: string;
}[] = [
  {
    name: "Srinagar",
    slug: "srinagar",
    anchorText: "Srinagar Tour Packages",
    connectivityNote:
      "Stay in authentic Dal Lake houseboats, enjoy Shikara rides, and visit Mughal Gardens (Nishat, Shalimar) and Shankaracharya Temple.",
  },
  {
    name: "Gulmarg",
    slug: "gulmarg",
    anchorText: "Gulmarg Tour Packages",
    connectivityNote:
      "Experience the world-famous Gulmarg Gondola cable car to Apharwat Peak, winter skiing, snowboarding, and alpine pine meadows.",
  },
  {
    name: "Pahalgam",
    slug: "pahalgam",
    anchorText: "Pahalgam Tour Packages",
    connectivityNote:
      "Explore the Valley of Shepherds along the Lidder River, Betaab Valley, Aru Valley, Chandanwari, and Pampore saffron fields.",
  },
  {
    name: "Sonamarg",
    slug: "sonamarg",
    anchorText: "Sonamarg Tour Packages",
    connectivityNote:
      "Visit the Meadow of Gold along the Sindh River with snow excursions to Thajiwas Glacier.",
  },
  {
    name: "Doodhpathri",
    slug: "doodhpathri",
    anchorText: "Doodhpathri Tour Packages",
    connectivityNote:
      "Discover the untouched Valley of Milk with lush green alpine pastures, pine forests, and tranquil mountain streams.",
  },
  {
    name: "Yusmarg",
    slug: "yusmarg",
    anchorText: "Yusmarg Tour Packages",
    connectivityNote:
      "Unwind in the peaceful Meadow of Jesus, an offbeat Kashmir gem surrounded by dense pine forests and snow peaks.",
  },
  {
    name: "Gurez Valley",
    slug: "gurez-valley",
    anchorText: "Gurez Valley Tour Packages",
    connectivityNote:
      "Explore scenic Gurez Valley along the Kishanganga River and iconic Habba Khatoon peak on customized Kashmir itineraries.",
  },
  {
    name: "Kashmir with Leh-Ladakh",
    slug: "kashmir-with-leh-ladakh",
    anchorText: "Kashmir with Leh-Ladakh Tour Packages",
    connectivityNote:
      "Combine Srinagar, Sonamarg, and Gulmarg with high-altitude Ladakh passes, Pangong Lake, and Nubra Valley.",
  },
  {
    name: "Kashmir with Vaishno Devi",
    slug: "kashmir-with-vaishno-devi",
    anchorText: "Kashmir with Vaishno Devi Package",
    connectivityNote:
      "Combine Mata Vaishno Devi darshan from Jammu/Katra with scenic Srinagar, Gulmarg, and Pahalgam sightseeing.",
  },
  {
    name: "Srinagar Gulmarg Pahalgam",
    slug: "srinagar-gulmarg-pahalgam",
    anchorText: "Srinagar Gulmarg Pahalgam Tour Package",
    connectivityNote:
      "Classic Kashmir triangle covering Dal Lake houseboat, Gulmarg Gondola, and Pahalgam Lidder Valley.",
  },
  {
    name: "Srinagar Gulmarg Sonamarg Pahalgam",
    slug: "srinagar-gulmarg-sonamarg-pahalgam",
    anchorText: "Srinagar Gulmarg Sonamarg Pahalgam Package",
    connectivityNote:
      "Complete 4-destination Kashmir circuit covering Srinagar, Sonamarg Glacier, Gulmarg snow peaks, and Pahalgam valleys.",
  },
];

export const KASHMIR_INTERNAL_LINK_SECTIONS: KashmirInternalLinkSection[] = [
  {
    id: "by-days",
    heading: "Kashmir packages by days",
    items: BY_DAYS_LIST.map((d) => ({
      name: d.name,
      slug: d.slug,
      href: `/kashmir-tour-packages/${d.slug}`,
      anchorText: d.anchorText,
      kind: "duration",
      regionId: "by-days",
      connectivityNote: d.connectivityNote,
    })),
  },
  {
    id: "by-destination",
    heading: "Kashmir packages by destination",
    items: BY_DESTINATION_LIST.map((d) => ({
      name: d.name,
      slug: d.slug,
      href: `/kashmir-tour-packages/${d.slug}`,
      anchorText: d.anchorText,
      kind: "destination_city",
      regionId: "by-destination",
      connectivityNote: d.connectivityNote,
    })),
  },
  {
    id: "north-india",
    heading: "Kashmir tour packages from North India",
    items: buildItems(NORTH_INDIA_CITIES, "origin_city", "north-india"),
  },
  {
    id: "west-central-india",
    heading: "Kashmir tour packages from West & Central India",
    items: buildItems(WEST_CENTRAL_INDIA_CITIES, "origin_city", "west-central-india"),
  },
  {
    id: "south-india",
    heading: "Kashmir tour packages from South India",
    items: buildItems(SOUTH_INDIA_CITIES, "origin_city", "south-india"),
  },
  {
    id: "east-northeast-india",
    heading: "Kashmir tour packages from East & North-East India",
    items: buildItems(EAST_NORTHEAST_INDIA_CITIES, "origin_city", "east-northeast-india"),
  },
  {
    id: "by-state",
    heading: "Kashmir tour packages by state",
    items: buildItems(BY_STATE_LIST, "origin_state", "by-state"),
  },
];

export const ALL_KASHMIR_INTERNAL_LINKS: KashmirInternalLinkItem[] =
  KASHMIR_INTERNAL_LINK_SECTIONS.flatMap((section) => section.items);
