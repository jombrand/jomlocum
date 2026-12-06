// Malaysian geo dictionary for the extractor. Names match supabase/seed/my_districts.csv exactly.
// Towns map to their district so "Bangsar" or "Subang" resolves to a filterable district + state.

export const STATES: Record<string, string[]> = {
  "Johor": ["johor", "jb"],
  "Kedah": ["kedah"],
  "Kelantan": ["kelantan"],
  "Melaka": ["melaka", "malacca"],
  "Negeri Sembilan": ["negeri sembilan", "n9", "n. sembilan", "nsembilan"],
  "Pahang": ["pahang"],
  "Penang": ["penang", "pulau pinang", "p. pinang"],
  "Perak": ["perak"],
  "Perlis": ["perlis"],
  "Selangor": ["selangor", "sgor"],
  "Terengganu": ["terengganu", "trg"],
  "Sabah": ["sabah"],
  "Sarawak": ["sarawak"],
  "Kuala Lumpur": ["kuala lumpur", "kl", "wp kuala lumpur"],
  "Putrajaya": ["putrajaya"],
  "Labuan": ["labuan"],
};

// town/area alias → [district, state]
export const TOWNS: Record<string, [string, string]> = {
  // Kuala Lumpur
  "bangsar": ["Kuala Lumpur", "Kuala Lumpur"], "cheras": ["Kuala Lumpur", "Kuala Lumpur"],
  "kepong": ["Kuala Lumpur", "Kuala Lumpur"], "setapak": ["Kuala Lumpur", "Kuala Lumpur"],
  "wangsa maju": ["Kuala Lumpur", "Kuala Lumpur"], "mont kiara": ["Kuala Lumpur", "Kuala Lumpur"],
  "sri petaling": ["Kuala Lumpur", "Kuala Lumpur"], "bukit jalil": ["Kuala Lumpur", "Kuala Lumpur"],
  "old klang road": ["Kuala Lumpur", "Kuala Lumpur"], "okr": ["Kuala Lumpur", "Kuala Lumpur"],
  "desa park": ["Kuala Lumpur", "Kuala Lumpur"], "segambut": ["Kuala Lumpur", "Kuala Lumpur"],
  "titiwangsa": ["Kuala Lumpur", "Kuala Lumpur"], "brickfields": ["Kuala Lumpur", "Kuala Lumpur"],
  "taman tun": ["Kuala Lumpur", "Kuala Lumpur"], "ttdi": ["Kuala Lumpur", "Kuala Lumpur"],
  "sentul": ["Kuala Lumpur", "Kuala Lumpur"], "kuchai lama": ["Kuala Lumpur", "Kuala Lumpur"],
  "sri hartamas": ["Kuala Lumpur", "Kuala Lumpur"], "pudu": ["Kuala Lumpur", "Kuala Lumpur"],
  "bukit bintang": ["Kuala Lumpur", "Kuala Lumpur"], "klcc": ["Kuala Lumpur", "Kuala Lumpur"],
  "jalan ipoh": ["Kuala Lumpur", "Kuala Lumpur"], "setiawangsa": ["Kuala Lumpur", "Kuala Lumpur"],
  // Selangor – Petaling
  "petaling jaya": ["Petaling", "Selangor"], "pj": ["Petaling", "Selangor"], "subang jaya": ["Petaling", "Selangor"],
  "subang": ["Petaling", "Selangor"], "usj": ["Petaling", "Selangor"], "puchong": ["Petaling", "Selangor"],
  "shah alam": ["Petaling", "Selangor"], "damansara": ["Petaling", "Selangor"], "kota damansara": ["Petaling", "Selangor"],
  "ara damansara": ["Petaling", "Selangor"], "kelana jaya": ["Petaling", "Selangor"], "sunway": ["Petaling", "Selangor"],
  "bandar sunway": ["Petaling", "Selangor"], "setia alam": ["Petaling", "Selangor"], "seksyen": ["Petaling", "Selangor"],
  "glenmarie": ["Petaling", "Selangor"], "sungai buloh": ["Petaling", "Selangor"], "bandar utama": ["Petaling", "Selangor"],
  "mutiara damansara": ["Petaling", "Selangor"], "ss2": ["Petaling", "Selangor"], "tropicana": ["Petaling", "Selangor"],
  // Selangor – others
  "kajang": ["Hulu Langat", "Selangor"], "bangi": ["Hulu Langat", "Selangor"], "semenyih": ["Hulu Langat", "Selangor"],
  "ampang": ["Hulu Langat", "Selangor"], "balakong": ["Hulu Langat", "Selangor"], "cheras selangor": ["Hulu Langat", "Selangor"],
  "batu caves": ["Gombak", "Selangor"], "selayang": ["Gombak", "Selangor"], "rawang": ["Gombak", "Selangor"],
  "gombak": ["Gombak", "Selangor"], "kuang": ["Gombak", "Selangor"],
  "klang": ["Klang", "Selangor"], "port klang": ["Klang", "Selangor"], "bukit tinggi": ["Klang", "Selangor"],
  "kapar": ["Klang", "Selangor"], "meru": ["Klang", "Selangor"], "bandar botanic": ["Klang", "Selangor"],
  "cyberjaya": ["Sepang", "Selangor"], "dengkil": ["Sepang", "Selangor"], "salak tinggi": ["Sepang", "Selangor"],
  "banting": ["Kuala Langat", "Selangor"], "jenjarom": ["Kuala Langat", "Selangor"],
  "kuala selangor": ["Kuala Selangor", "Selangor"], "puncak alam": ["Kuala Selangor", "Selangor"],
  "kuala kubu bharu": ["Hulu Selangor", "Selangor"], "kkb": ["Hulu Selangor", "Selangor"],
  "bukit beruntung": ["Hulu Selangor", "Selangor"], "sabak bernam": ["Sabak Bernam", "Selangor"],
  "sekinchan": ["Sabak Bernam", "Selangor"],
  // Johor
  "johor bahru": ["Johor Bahru", "Johor"], "skudai": ["Johor Bahru", "Johor"], "iskandar puteri": ["Johor Bahru", "Johor"],
  "nusajaya": ["Johor Bahru", "Johor"], "pasir gudang": ["Johor Bahru", "Johor"], "masai": ["Johor Bahru", "Johor"],
  "mount austin": ["Johor Bahru", "Johor"], "tebrau": ["Johor Bahru", "Johor"], "kulai": ["Kulai", "Johor"],
  "batu pahat": ["Batu Pahat", "Johor"], "muar": ["Muar", "Johor"], "kluang": ["Kluang", "Johor"],
  "segamat": ["Segamat", "Johor"], "pontian": ["Pontian", "Johor"], "kota tinggi": ["Kota Tinggi", "Johor"],
  // Penang
  "georgetown": ["Timur Laut", "Penang"], "george town": ["Timur Laut", "Penang"], "jelutong": ["Timur Laut", "Penang"],
  "air itam": ["Timur Laut", "Penang"], "tanjung tokong": ["Timur Laut", "Penang"],
  "bayan lepas": ["Barat Daya", "Penang"], "balik pulau": ["Barat Daya", "Penang"], "bayan baru": ["Barat Daya", "Penang"],
  "butterworth": ["Seberang Perai Utara", "Penang"], "bukit mertajam": ["Seberang Perai Tengah", "Penang"],
"nibong tebal": ["Seberang Perai Selatan", "Penang"],
  "simpang ampat": ["Seberang Perai Selatan", "Penang"],
  // Perak
  "ipoh": ["Kinta", "Perak"], "taiping": ["Larut Matang dan Selama", "Perak"], "teluk intan": ["Hilir Perak", "Perak"],
  "sitiawan": ["Manjung", "Perak"], "lumut": ["Manjung", "Perak"], "kampar": ["Kampar", "Perak"],
  "tanjung malim": ["Muallim", "Perak"], "batu gajah": ["Kinta", "Perak"],
  // Others
  "seremban": ["Seremban", "Negeri Sembilan"], "nilai": ["Seremban", "Negeri Sembilan"],
  "port dickson": ["Port Dickson", "Negeri Sembilan"], "kuantan": ["Kuantan", "Pahang"], "temerloh": ["Temerloh", "Pahang"],
  "bentong": ["Bentong", "Pahang"], "alor setar": ["Kota Setar", "Kedah"], "alor star": ["Kota Setar", "Kedah"],
  "sungai petani": ["Kuala Muda", "Kedah"], "kulim": ["Kulim", "Kedah"], "langkawi": ["Langkawi", "Kedah"],
  "kangar": ["Perlis", "Perlis"], "kota bharu": ["Kota Bharu", "Kelantan"], "kuala terengganu": ["Kuala Terengganu", "Terengganu"],
  "kemaman": ["Kemaman", "Terengganu"], "ayer keroh": ["Melaka Tengah", "Melaka"], "melaka city": ["Melaka Tengah", "Melaka"],
  "kota kinabalu": ["Kota Kinabalu", "Sabah"], "kk": ["Kota Kinabalu", "Sabah"], "sandakan": ["Sandakan", "Sabah"],
  "tawau": ["Tawau", "Sabah"], "penampang": ["Penampang", "Sabah"], "kuching": ["Kuching", "Sarawak"],
  "miri": ["Miri", "Sarawak"], "sibu": ["Sibu", "Sarawak"], "bintulu": ["Bintulu", "Sarawak"],
  "putrajaya": ["Putrajaya", "Putrajaya"], "labuan": ["Labuan", "Labuan"],
};

export interface Place { state?: string; district?: string; area?: string }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (s: string) => new RegExp(`(^|[^a-z0-9])${esc(s)}([^a-z0-9]|$)`, "i");

/** Longest-alias-first match so "subang jaya" wins over "subang", "kuala selangor" over "selangor". */
export function findPlace(text: string): Place {
  const t = text.toLowerCase();
  const towns = Object.keys(TOWNS).sort((a, b) => b.length - a.length);
  for (const town of towns) {
    if (wordRe(town).test(t)) {
      const [district, state] = TOWNS[town];
      const area = town.length <= 3 ? town.toUpperCase() : town.replace(/\b\w/g, (c) => c.toUpperCase());
      return { state, district, area };
    }
  }
  const aliases = Object.entries(STATES).flatMap(([s, al]) => al.map((a) => [a, s] as const))
    .sort((a, b) => b[0].length - a[0].length);
  for (const [alias, state] of aliases) {
    if (alias.length <= 3 && !new RegExp(`(^|[^a-z0-9])${esc(alias)}([^a-z0-9]|$)`).test(t)) continue;
    if (wordRe(alias).test(t)) {
      if (["Kuala Lumpur", "Putrajaya", "Labuan", "Perlis"].includes(state)) return { state, district: state };
      return { state };
    }
  }
  return {};
}

export const STATE_NAMES = Object.keys(STATES);
export const hashtag = (s: string) => "#" + s.toLowerCase().replace(/[^a-z0-9]+/g, "");
