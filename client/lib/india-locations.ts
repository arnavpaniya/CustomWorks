export const INDIA_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export type IndiaState = (typeof INDIA_STATES)[number];

export const INDIA_CITIES_BY_STATE: Record<string, string[]> = {
  Karnataka: [
    "Bengaluru",
    "Mysuru",
    "Mangaluru",
    "Hubballi-Dharwad",
    "Belagavi",
    "Kalaburagi",
    "Davanagere",
    "Ballari",
    "Vijayapura",
    "Shivamogga",
    "Tumakuru",
    "Udupi",
    "Bidar",
    "Hassan",
    "Mandya",
    "Chikkamagaluru",
    "Kolar",
    "Raichur",
    "Bagalkot",
    "Chitradurga",
    "Gadag",
    "Haveri",
    "Koppal",
    "Yadgir",
    "Ramanagara",
    "Chikkaballapura",
    "Kodagu",
    "Chamarajanagar",
  ],
  Maharashtra: [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Thane",
    "Nashik",
    "Navi Mumbai",
    "Chhatrapati Sambhaji Nagar (Aurangabad)",
    "Solapur",
    "Kolhapur",
    "Amravati",
    "Nanded",
    "Sangli",
    "Jalgaon",
    "Akola",
    "Latur",
    "Dhule",
    "Ahmednagar",
    "Chandrapur",
    "Parbhani",
    "Satara",
    "Beed",
    "Yavatmal",
    "Raigad",
    "Ratnagiri",
    "Sindhudurg",
    "Wardha",
    "Bhandara",
    "Gondia",
    "Gadchiroli",
    "Hingoli",
    "Jalna",
    "Nandurbar",
    "Dharashiv (Osmanabad)",
    "Palghar",
    "Washim",
  ],
  Delhi: [
    "New Delhi",
    "Central Delhi",
    "North Delhi",
    "South Delhi",
    "East Delhi",
    "West Delhi",
    "North East Delhi",
    "North West Delhi",
    "South East Delhi",
    "South West Delhi",
    "Shahdara",
  ],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Tirunelveli",
    "Tiruppur",
    "Ranipet",
    "Nagercoil",
    "Thanjavur",
    "Vellore",
    "Kancheepuram",
    "Erode",
    "Dindigul",
    "Cuddalore",
    "Karur",
    "Nagapattinam",
    "Namakkal",
    "Pudukkottai",
    "Ramanathapuram",
    "Sivaganga",
    "Theni",
    "Thiruvallur",
    "Thiruvarur",
    "Thoothukudi",
    "Tiruvannamalai",
    "Viluppuram",
    "Virudhunagar",
    "Krishnagiri",
    "Dharmapuri",
  ],
  Telangana: [
    "Hyderabad",
    "Secunderabad",
    "Warangal",
    "Nizamabad",
    "Khammam",
    "Karimnagar",
    "Ramagundam",
    "Mahbubnagar",
    "Nalgonda",
    "Adilabad",
    "Suryapet",
    "Miryalaguda",
    "Siddipet",
    "Jagtial",
  ],
  Gujarat: [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Bhavnagar",
    "Jamnagar",
    "Junagadh",
    "Gandhinagar",
    "Anand",
    "Navsari",
    "Morbi",
    "Nadiad",
    "Surendranagar",
    "Bharuch",
    "Mehsana",
    "Bhuj",
    "Porbandar",
    "Palanpur",
    "Valsad",
    "Vapi",
  ],
  "Uttar Pradesh": [
    "Noida",
    "Greater Noida",
    "Ghaziabad",
    "Lucknow",
    "Kanpur",
    "Varanasi",
    "Agra",
    "Prayagraj (Allahabad)",
    "Meerut",
    "Bareilly",
    "Aligarh",
    "Moradabad",
    "Saharanpur",
    "Gorakhpur",
    "Ayodhya (Faizabad)",
    "Jhansi",
    "Muzaffarnagar",
    "Mathura",
    "Firozabad",
    "Rampur",
    "Shahjahanpur",
    "Farrukhabad",
    "Mau",
    "Hapur",
    "Etawah",
    "Mirzapur",
    "Bulandshahr",
    "Sambhal",
    "Amroha",
    "Hardoi",
    "Fatehpur",
    "Raebareli",
    "Orai",
    "Sitapur",
    "Bahraich",
    "Modinagar",
    "Unnao",
    "Jaunpur",
    "Lakhimpur",
    "Hathras",
    "Banda",
    "Pilibhit",
    "Barabanki",
  ],
  "West Bengal": [
    "Kolkata",
    "Howrah",
    "Durgapur",
    "Asansol",
    "Siliguri",
    "Bardhaman",
    "Malda",
    "Baharampur",
    "Habra",
    "Kharagpur",
    "Shantipur",
    "Dankuni",
    "Dhulian",
    "Ranaghat",
    "Haldia",
    "Raiganj",
    "Krishnanagar",
    "Nabadwip",
    "Midnapore",
    "Jalpaiguri",
    "Balurghat",
    "Basirhat",
    "Bankura",
    "Chakdaha",
    "Darjeeling",
    "Alipurduar",
    "Purulia",
    "Cooch Behar",
  ],
  Haryana: [
    "Gurugram (Gurgaon)",
    "Faridabad",
    "Panipat",
    "Ambala",
    "Yamunanagar",
    "Rohtak",
    "Hisar",
    "Karnal",
    "Sonipat",
    "Panchkula",
    "Bhiwani",
    "Sirsa",
    "Bahadurgarh",
    "Jind",
    "Thanesar",
    "Kaithal",
    "Rewari",
    "Palwal",
  ],
  Rajasthan: [
    "Jaipur",
    "Jodhpur",
    "Kota",
    "Bikaner",
    "Ajmer",
    "Udaipur",
    "Bhilwara",
    "Alwar",
    "Bharatpur",
    "Sikar",
    "Pali",
    "Sri Ganganagar",
    "Hanumangarh",
    "Beawar",
    "Barmer",
    "Chittorgarh",
    "Jhunjhunu",
    "Tonk",
    "Kishangarh",
    "Churu",
    "Sawai Madhopur",
  ],
  Kerala: [
    "Kochi",
    "Thiruvananthapuram",
    "Kozhikode",
    "Kollam",
    "Thrissur",
    "Kannur",
    "Alappuzha",
    "Kottayam",
    "Palakkad",
    "Manjeri",
    "Thalassery",
    "Ponnani",
    "Vatakara",
    "Kanhangad",
    "Payyanur",
    "Koyilandy",
    "Paravur",
    "Neyyattinkara",
    "Malappuram",
    "Kasaragod",
  ],
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Guntur",
    "Nellore",
    "Kurnool",
    "Rajahmundry",
    "Tirupati",
    "Kakinada",
    "Kadapa",
    "Anantapur",
    "Eluru",
    "Vizianagaram",
    "Proddatur",
    "Nandyal",
    "Ongole",
    "Adoni",
    "Madanapalle",
    "Machilipatnam",
    "Tenali",
    "Chittoor",
    "Hindupur",
    "Bhimavaram",
    "Srikakulam",
  ],
  "Madhya Pradesh": [
    "Indore",
    "Bhopal",
    "Jabalpur",
    "Gwalior",
    "Ujjain",
    "Sagar",
    "Dewas",
    "Satna",
    "Ratlam",
    "Rewa",
    "Katni",
    "Singrauli",
    "Burhanpur",
    "Khandwa",
    "Bhind",
    "Chhindwara",
    "Guna",
    "Shivpuri",
    "Vidisha",
    "Damoh",
    "Mandsaur",
    "Khargone",
    "Neemuch",
    "Pithampur",
    "Narmadapuram",
  ],
  Bihar: [
    "Patna",
    "Gaya",
    "Bhagalpur",
    "Muzaffarpur",
    "Purnia",
    "Darbhanga",
    "Bihar Sharif",
    "Arrah",
    "Begusarai",
    "Katihar",
    "Munger",
    "Chhapra",
    "Danapur",
    "Bettiah",
    "Saharsa",
    "Sasaram",
    "Hajipur",
    "Dehri",
    "Siwan",
    "Motihari",
    "Nawada",
    "Bagaha",
    "Buxar",
    "Kishanganj",
    "Sitamarhi",
    "Jamalpur",
    "Jehanabad",
    "Aurangabad",
  ],
  Punjab: [
    "Ludhiana",
    "Amritsar",
    "Jalandhar",
    "Patiala",
    "Bathinda",
    "Mohali (SAS Nagar)",
    "Hoshiarpur",
    "Batala",
    "Pathankot",
    "Moga",
    "Abohar",
    "Malerkotla",
    "Khanna",
    "Muktsar",
    "Barnala",
    "Firozpur",
    "Kapurthala",
    "Phagwara",
    "Rajpura",
    "Zirakpur",
  ],
  Odisha: [
    "Bhubaneswar",
    "Cuttack",
    "Rourkela",
    "Berhampur",
    "Sambalpur",
    "Puri",
    "Balasore",
    "Bhadrak",
    "Baripada",
    "Jharsuguda",
    "Jeypore",
    "Bargarh",
    "Rayagada",
    "Bolangir",
    "Dhenkanal",
    "Kendujhar",
    "Angul",
  ],
  Assam: [
    "Guwahati",
    "Silchar",
    "Dibrugarh",
    "Jorhat",
    "Nagaon",
    "Tinsukia",
    "Tezpur",
    "Bongaigaon",
    "Karimganj",
    "Sivasagar",
    "Goalpara",
    "Barpeta",
    "North Lakhimpur",
    "Dhubri",
    "Diphu",
  ],
  Jharkhand: [
    "Ranchi",
    "Jamshedpur",
    "Dhanbad",
    "Bokaro Steel City",
    "Deoghar",
    "Phusro",
    "Hazaribagh",
    "Giridih",
    "Ramgarh",
    "Medininagar",
    "Chirkunda",
    "Chaibasa",
  ],
  Chhattisgarh: [
    "Raipur",
    "Bhilai",
    "Bilaspur",
    "Korba",
    "Durg",
    "Rajnandgaon",
    "Jagdalpur",
    "Raigarh",
    "Ambikapur",
    "Dhamtari",
    "Mahasamund",
  ],
  Uttarakhand: [
    "Dehradun",
    "Haridwar",
    "Roorkee",
    "Haldwani",
    "Rudrapur",
    "Kashipur",
    "Rishikesh",
    "Nainital",
    "Mussoorie",
    "Pithoragarh",
    "Almora",
    "Kotdwar",
  ],
  "Himachal Pradesh": [
    "Shimla",
    "Dharamshala",
    "Solan",
    "Mandi",
    "Palampur",
    "Baddi",
    "Nahan",
    "Paonta Sahib",
    "Sundarnagar",
    "Kullu",
    "Manali",
    "Una",
    "Hamirpur",
    "Bilaspur",
    "Chamba",
  ],
  Goa: [
    "Panaji",
    "Margao",
    "Vasco da Gama",
    "Mapusa",
    "Ponda",
    "Bicholim",
    "Curchorem",
    "Cuncolim",
  ],
  "Jammu and Kashmir": [
    "Srinagar",
    "Jammu",
    "Anantnag",
    "Baramulla",
    "Kathua",
    "Udhampur",
    "Sopore",
    "Punch",
    "Rajouri",
  ],
  Ladakh: ["Leh", "Kargil"],
  Chandigarh: ["Chandigarh"],
  Puducherry: ["Puducherry", "Karaikal", "Mahe", "Yanam"],
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],
  Lakshadweep: ["Kavaratti", "Agatti", "Amini", "Andrott"],
  Sikkim: ["Gangtok", "Namchi", "Gyalshing", "Mangan"],
  Tripura: [
    "Agartala",
    "Dharmanagar",
    "Udaipur",
    "Kailashahar",
    "Belonia",
    "Khowai",
  ],
  Meghalaya: ["Shillong", "Tura", "Jowai", "Nongpoh", "Williamnagar"],
  Manipur: [
    "Imphal",
    "Thoubal",
    "Bishnupur",
    "Churachandpur",
    "Kakching",
    "Ukhrul",
  ],
  Nagaland: [
    "Kohima",
    "Dimapur",
    "Mokokchung",
    "Tuensang",
    "Wokha",
    "Zunheboto",
  ],
  Mizoram: ["Aizawl", "Lunglei", "Champhai", "Serchhip", "Kolasib"],
  "Arunachal Pradesh": [
    "Itanagar",
    "Naharlagun",
    "Pasighat",
    "Tawang",
    "Ziro",
    "Tezu",
  ],
};

/**
 * Normalizes state name string from external APIs to our canonical INDIA_STATES list.
 */
export function normalizeStateName(raw?: string): string {
  if (!raw) return "";
  const cleaned = raw.trim().toLowerCase();
  
  // Specific synonyms or aliases
  if (cleaned === "delhi" || cleaned === "new delhi" || cleaned.includes("nct of delhi")) {
    return "Delhi";
  }
  if (cleaned.includes("jammu")) return "Jammu and Kashmir";
  if (cleaned.includes("daman") || cleaned.includes("diu") || cleaned.includes("dadra")) {
    return "Dadra and Nagar Haveli and Daman and Diu";
  }
  if (cleaned.includes("andaman")) return "Andaman and Nicobar Islands";
  if (cleaned.includes("pondicherry") || cleaned.includes("puducherry")) return "Puducherry";
  if (cleaned.includes("orissa")) return "Odisha";
  if (cleaned.includes("uttaranchal")) return "Uttarakhand";

  const exactMatch = INDIA_STATES.find(
    (s) => s.toLowerCase() === cleaned
  );
  if (exactMatch) return exactMatch;

  const partialMatch = INDIA_STATES.find(
    (s) => cleaned.includes(s.toLowerCase()) || s.toLowerCase().includes(cleaned)
  );
  return partialMatch || raw.trim();
}

/**
 * Normalizes city/district names (e.g. Bangalore -> Bengaluru, Gurgaon -> Gurugram (Gurgaon)).
 */
export function normalizeCityName(raw?: string, state?: string): string {
  if (!raw) return "";
  const cleaned = raw.trim();
  const lower = cleaned.toLowerCase();

  if (lower === "bangalore" || lower.startsWith("bangalore")) {
    return "Bengaluru";
  }
  if (lower === "gurgaon" || lower.includes("gurgaon") || lower.includes("gurugram")) {
    return "Gurugram (Gurgaon)";
  }
  if (lower === "gautam buddha nagar" || lower === "gautam buddh nagar") {
    return "Noida";
  }
  if (lower === "mysore") return "Mysuru";
  if (lower === "mangalore") return "Mangaluru";
  if (lower === "calcutta") return "Kolkata";
  if (lower === "madras") return "Chennai";
  if (lower === "bombay") return "Mumbai";
  if (lower === "poona") return "Pune";
  if (lower === "baroda") return "Vadodara";
  if (lower === "cochin") return "Kochi";
  if (lower === "trivandrum") return "Thiruvananthapuram";
  if (lower === "banaras" || lower === "kashi") return "Varanasi";
  if (lower === "allahabad") return "Prayagraj (Allahabad)";
  if (lower === "faizabad") return "Ayodhya (Faizabad)";
  if (lower === "aurangabad" && state === "Maharashtra") {
    return "Chhatrapati Sambhaji Nagar (Aurangabad)";
  }

  // Check if it exists in the state's city list
  if (state && INDIA_CITIES_BY_STATE[state]) {
    const match = INDIA_CITIES_BY_STATE[state].find(
      (c) => c.toLowerCase() === lower || c.toLowerCase().includes(lower) || lower.includes(c.toLowerCase())
    );
    if (match) return match;
  }

  return cleaned;
}

/**
 * Instant fallback lookup based on Indian pincode prefix routing zones.
 */
export function getFastPincodeEstimate(pincode: string): { state?: string; city?: string } | null {
  const pin = pincode.trim().replace(/\D/g, "");
  if (pin.length < 3) return null;

  if (pin.startsWith("560")) return { state: "Karnataka", city: "Bengaluru" };
  if (pin.startsWith("57") || pin.startsWith("58") || pin.startsWith("59")) return { state: "Karnataka" };
  if (pin.startsWith("110")) return { state: "Delhi", city: "New Delhi" };
  if (pin.startsWith("400")) return { state: "Maharashtra", city: "Mumbai" };
  if (pin.startsWith("411")) return { state: "Maharashtra", city: "Pune" };
  if (pin.startsWith("600")) return { state: "Tamil Nadu", city: "Chennai" };
  if (pin.startsWith("641")) return { state: "Tamil Nadu", city: "Coimbatore" };
  if (pin.startsWith("500")) return { state: "Telangana", city: "Hyderabad" };
  if (pin.startsWith("700")) return { state: "West Bengal", city: "Kolkata" };
  if (pin.startsWith("380")) return { state: "Gujarat", city: "Ahmedabad" };
  if (pin.startsWith("395")) return { state: "Gujarat", city: "Surat" };
  if (pin.startsWith("302")) return { state: "Rajasthan", city: "Jaipur" };
  if (pin.startsWith("122")) return { state: "Haryana", city: "Gurugram (Gurgaon)" };
  if (pin.startsWith("2013")) return { state: "Uttar Pradesh", city: "Noida" };
  if (pin.startsWith("2010")) return { state: "Uttar Pradesh", city: "Ghaziabad" };
  if (pin.startsWith("226")) return { state: "Uttar Pradesh", city: "Lucknow" };
  if (pin.startsWith("208")) return { state: "Uttar Pradesh", city: "Kanpur" };
  if (pin.startsWith("682")) return { state: "Kerala", city: "Kochi" };
  if (pin.startsWith("695")) return { state: "Kerala", city: "Thiruvananthapuram" };
  if (pin.startsWith("160")) return { state: "Chandigarh", city: "Chandigarh" };
  if (pin.startsWith("800")) return { state: "Bihar", city: "Patna" };
  if (pin.startsWith("751")) return { state: "Odisha", city: "Bhubaneswar" };
  if (pin.startsWith("781")) return { state: "Assam", city: "Guwahati" };
  if (pin.startsWith("834")) return { state: "Jharkhand", city: "Ranchi" };
  if (pin.startsWith("492")) return { state: "Chhattisgarh", city: "Raipur" };
  if (pin.startsWith("462")) return { state: "Madhya Pradesh", city: "Bhopal" };
  if (pin.startsWith("452")) return { state: "Madhya Pradesh", city: "Indore" };
  if (pin.startsWith("248")) return { state: "Uttarakhand", city: "Dehradun" };
  if (pin.startsWith("171")) return { state: "Himachal Pradesh", city: "Shimla" };
  if (pin.startsWith("403")) return { state: "Goa", city: "Panaji" };
  if (pin.startsWith("190")) return { state: "Jammu and Kashmir", city: "Srinagar" };
  if (pin.startsWith("180")) return { state: "Jammu and Kashmir", city: "Jammu" };

  return null;
}

/**
 * Public lookup function that queries the local proxy API or external API,
 * returning auto-detected State and City.
 */
export async function lookupPincode(pincode: string): Promise<{
  success: boolean;
  state?: string;
  city?: string;
  district?: string;
  error?: string;
}> {
  const cleanPin = pincode.trim().replace(/\D/g, "");
  if (cleanPin.length !== 6) {
    return { success: false, error: "Pincode must be 6 digits" };
  }

  try {
    // Call our Next.js API route to bypass CORS
    const res = await fetch(`/api/pincode/${cleanPin}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && (data.state || data.city)) {
        return {
          success: true,
          state: data.state,
          city: data.city,
          district: data.district,
        };
      }
    }
  } catch {
    // Ignore and fallback to fast prefix lookup
  }

  // Fallback to static prefix estimates
  const fast = getFastPincodeEstimate(cleanPin);
  if (fast && fast.state) {
    return {
      success: true,
      state: fast.state,
      city: fast.city,
    };
  }

  return { success: false, error: "Could not auto-detect location" };
}
