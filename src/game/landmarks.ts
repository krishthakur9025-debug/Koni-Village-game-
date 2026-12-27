import type { ColliderBox, DiyaPickupDef, LandmarkDef } from './types';

/**
 * Spatial coordinate convention:
 *  - -X = West  (Gorakhpur on main highway, left branch road to 5 under-construction towers)
 *  - +X = East  (Kasia on main highway, right kacha road with transformer, Pipraich NE fork)
 *  - -Z = North (Walking from Koni Tiraha deep into Koni Village)
 *  - +Z = South (Across the highway from village entrance -> Temple Complex, Large Mud Hut & 6-Tree Orchard)
 */

export const WORLD_BOUNDS = {
  minX: -200,
  maxX: 225,
  minZ: -895,
  maxZ: 120,
} as const;

export const HIGHWAY_Z = 0;
export const HIGHWAY_HALF_WIDTH = 5.4;
export const VILLAGE_ROAD_HALF_WIDTH = 3.6;
export const CONSTRUCTION_ROAD_Z = -120;
export const KACHA_ROAD_Z = -194;
export const PIPRAICH_FORK_Z = -528;
export const INNER_VILLAGE_X = 16;
export const SHARMA_ROAD_Z = -690;
export const SHARMA_GALI_X = 72;
export const POND_CENTER_X = 26;
export const POND_CENTER_Z = -764;
export const PIPRAICH_ROAD_HALF_WIDTH = 3.2;
export const BRIDGE_X = -82;
export const HANUMAN_X = -51.0;
export const HANUMAN_Z = 15.0;
export const BHOLENATH_X = -104.5;
export const BHOLENATH_Z = 20.5;
export const SHAMSHAN_X = -132.5;
export const SHAMSHAN_Z = 34.0;
export const INDIANOIL_X = 54;
export const AMAN_MOBILE_X = 82;
export const KASIA_GANTRY_X = 110.5;
export const WEST_KACHA_Z = -194;
export const KALI_MATA_X = 16.0;
export const KALI_MATA_Z = -790.0;
export const GUPTA_X = -60.0;
export const GUPTA_Z = -585.0;

export const SPAWN_POINT = {
  x: 0,
  z: -2.0,
  yaw: 0, // facing -Z into Koni Village entrance market & single-pole Pipraich 9km gate
} as const;

export const LANDMARK_POINTS = 100;
export const DIYA_POINTS = 50;

export const LANDMARKS: LandmarkDef[] = [
  {
    id: 'koni-tiraha',
    order: 1,
    titleHi: 'कोनी तिराहा · चाय समोसा पान भंडार',
    titleEn: 'Koni Tiraha & Roadside Stalls',
    subtitle: 'West: Gorakhpur · East: Kasia · North: Koni',
    descriptionHi: 'पश्चिम में गोरखपुर, पूरब में कसया और उत्तर में कोनी गांव जाने वाला तिराहा, जहाँ दोनों ओर चाय, समोसा, पान भंडार और फल की दुकानें हैं।',
    descriptionEn: 'Main T-junction linking Gorakhpur (west), Kasia (east), and Koni village (north), lined with chai, samosa, paan, and fruit stalls on both sides.',
    x: 0,
    z: 0,
    discoverRadius: 9.5,
    warpX: 0,
    warpZ: -2,
    warpYaw: 0,
    accentColor: '#f59e0b',
    category: 'junction',
  },
  {
    id: 'gorakhpur-bridge',
    order: 2,
    titleHi: 'गोरखपुर मार्ग · बड़ा पुल',
    titleEn: 'Gorakhpur Highway Bridge',
    subtitle: 'West Highway (500m) · River Canal Crossing',
    descriptionHi: 'पश्चिम दिशा में गोरखपुर जाने वाले मुख्य मार्ग पर लगभग 500 मीटर दूर नदी/नहर के ऊपर बना बड़ा सा पुल, जहाँ रेलिंग और चौड़ी सड़क है।',
    descriptionEn: 'A wide concrete highway bridge west toward Gorakhpur, crossing a blue canal with side parapets, piers, and glowing streetlamps.',
    x: -82,
    z: 0,
    discoverRadius: 16,
    warpX: -55,
    warpZ: 0,
    warpYaw: Math.PI / 2,
    accentColor: '#0284c7',
    category: 'civic',
  },
  {
    id: 'indianoil-pump',
    order: 3,
    titleHi: 'इंडियन ऑयल पेट्रोल पंप',
    titleEn: 'IndianOil Petrol Pump',
    subtitle: 'Kasia Rd North (Left) · Open Field & Canopy',
    descriptionHi: 'कसया जाने वाले रोड पर बाईं दिशा में बड़े खुले फील्ड के बीच इंडियन ऑयल का बड़ा पेट्रोल पंप, जिसमें नारंगी-नीली छत, पंप मशीनें और प्राइस बोर्ड है।',
    descriptionEn: 'Set inside a wide open field on the left side of Kasia Road, featuring an orange-and-blue IndianOil canopy, fuel islands, office, and tall price totem.',
    x: 54,
    z: -20,
    discoverRadius: 14,
    warpX: 54,
    warpZ: -4.2,
    warpYaw: 0,
    accentColor: '#f26522',
    category: 'shop',
  },
  {
    id: 'aman-mobile',
    order: 4,
    titleHi: 'अमन मोबाइल (2 फ्लोर · ऊपर वाला कमरा)',
    titleEn: 'Aman Mobile (2nd Floor Shop)',
    subtitle: 'Kasia Rd East · Past IndianOil Pump',
    descriptionHi: 'कसया रोड पर पेट्रोल पंप के आगे बड़े खुले फील्ड के बाद 2 फ्लोर का मकान है, जिसके ऊपर वाले कमरे में अमन मोबाइल की दुकान है।',
    descriptionEn: 'East of the petrol pump along Kasia Road sits a 2-floor house with an open front yard and Aman Mobile shop occupying the upper-floor room.',
    x: 82,
    z: -16.5,
    discoverRadius: 12,
    warpX: 82,
    warpZ: -4.5,
    warpYaw: 0,
    accentColor: '#2563eb',
    category: 'shop',
  },
  {
    id: 'temple-complex',
    order: 5,
    titleHi: 'शिव · छतरी बाबा · शनि देव मंदिर, झोपड़ी व 5-पेड़ बगीचा',
    titleEn: 'Temples, Large Mud Hut & 5-Tree Orchard',
    subtitle: 'Across Highway · Shiv, Chhatri Baba, Shani Dev',
    descriptionHi: 'मुख्य सड़क के उस पार बड़े अस्थल में अर्ध-शरीर प्रतिमा है; नीचे उतरकर पहले बीच में बड़ी चार-कोना झोपड़ी और बगल में 5 पेड़ों का बगीचा है। इसके पीछे शिव मंदिर, बीच में छतरी बाबा और शनि देव मंदिर हैं।',
    descriptionEn: 'Across the highway sits a large bust shrine (upper body only); step down into the plaza to find the large 4-cornered mud hut center-front with the 5-tree orchard beside it, and Shiv, Chhatri Baba, and Shani Dev temples behind them.',
    x: 0,
    z: 17.5,
    discoverRadius: 12.5,
    warpX: 2.0,
    warpZ: 4.0,
    warpYaw: Math.PI + 0.08,
    accentColor: '#ea580c',
    category: 'temple',
  },
  {
    id: 'neeraj-mobile',
    order: 6,
    titleHi: 'चाय-समोसा (टीन-छत) व नीरज मोबाइल कम्यूनिकेशन',
    titleEn: 'Tin-Roof Chai-Samosa & Neeraj Mobile',
    subtitle: 'Right Side (East) · Tables & Chairs Before Mobile Shop',
    descriptionHi: 'कोनी गांव की ओर मुड़ते ही दाईं दिशा में नीरज मोबाइल कम्यूनिकेशन की दुकान से पहले एक टीन-छत की चाय समोसा दुकान है जिसमें मेज-कुर्सी लगी हैं।',
    descriptionEn: 'Entering Koni village on the right, a tin-roof chai & samosa shop with tables and chairs sits right before Neeraj Mobile Communication.',
    x: 7.5,
    z: -17.4,
    discoverRadius: 10.5,
    warpX: 0.2,
    warpZ: -7.6,
    warpYaw: -0.42,
    accentColor: '#0284c7',
    category: 'shop',
  },
  {
    id: 'pipraich-gate',
    order: 7,
    titleHi: 'पिपराइच 9 km सिंगल पोल गेट',
    titleEn: 'Single-Pole Pipraich 9 km Gate',
    subtitle: 'Right-Side Cantilever Iron Gate',
    descriptionHi: 'बाज़ार के आगे रोड के दाईं दिशा में लगा सिंगल पोल लोहे का गेट जिस पर “पिपराइच 9 km” लिखा है।',
    descriptionEn: 'A distinctive single-pole cantilevered iron gate mounted on the right side of the road reading “Pipraich 9 km”.',
    x: 2.0,
    z: -28.0,
    discoverRadius: 9.5,
    warpX: -0.5,
    warpZ: -20.5,
    warpYaw: -0.18,
    accentColor: '#2563eb',
    category: 'gate',
  },
  {
    id: 'gym-class-carpenter',
    order: 8,
    titleHi: 'जिम · ऑनलाइन क्लास · कारपेंटर (बड़ा द्वार)',
    titleEn: 'Multi-Shop House & Grand Gate',
    subtitle: 'Right Side · After 40–40 Fields',
    descriptionHi: '40–40 खेतों के बाद रोड के दाईं दिशा में बड़े खुले फील्ड और घर के आगे खुले मैदान वाला खूब बड़े द्वार का 2 फ्लोर मकान है, जिसमें जिम, ऑनलाइन क्लास और कारपेंटर की दुकान है।',
    descriptionEn: 'Past 40 fields on each side and a large open side and front field stands a grand 2-floor right-side house with a wide archway and tin-roof porch housing a gym, online class center, and carpenter shop.',
    x: 11.5,
    z: -70.0,
    discoverRadius: 10.5,
    warpX: -0.5,
    warpZ: -61.0,
    warpYaw: -0.52,
    accentColor: '#dc2626',
    category: 'shop',
  },
  {
    id: 'sunny-kirana',
    order: 9,
    titleHi: 'सन्नी किराना स्टोर (2 फ्लोर)',
    titleEn: 'Sunny Kirana Store (2-Floor)',
    subtitle: 'Left Side · Opposite Hardware Store',
    descriptionHi: 'सड़क के बाईं दिशा में 2 फ्लोर की छोटी दुकान — प्रसिद्ध सन्नी किराना स्टोर, जिसके ठीक सामने हार्डवेयर की दुकान है।',
    descriptionEn: 'Compact 2-floor neighborhood provision shop on the left side, directly across from the Hardware Store.',
    x: -7.5,
    z: -84.0,
    discoverRadius: 9.5,
    warpX: -0.5,
    warpZ: -76.5,
    warpYaw: 0.45,
    accentColor: '#eab308',
    category: 'shop',
  },
  {
    id: 'hardware-store',
    order: 10,
    titleHi: 'हार्डवेयर की दुकान',
    titleEn: 'Hardware Store',
    subtitle: 'Right Side · Opposite Sunny Kirana',
    descriptionHi: 'सन्नी किराना स्टोर के ठीक सामने स्थित हार्डवेयर की दुकान और उसके बगल का मकान।',
    descriptionEn: 'Directly across from Sunny Kirana Store, stocked with pipes, paint, and tools.',
    x: 7.5,
    z: -84.0,
    discoverRadius: 9.5,
    warpX: 0.5,
    warpZ: -76.5,
    warpYaw: -0.45,
    accentColor: '#0369a1',
    category: 'shop',
  },
  {
    id: 'five-towers-construction',
    order: 11,
    titleHi: '5 विशाल निर्माणाधीन सरकारी बिल्डिंग (बाउंड्री सहित)',
    titleEn: '5 Walled High-Rise Govt Towers',
    subtitle: 'West Branch Road · Gate & Perimeter Boundary',
    descriptionHi: '50–50 खेतों के बाद बाईं ओर जाने वाली सड़क पर गेट से आगे बाउंड्री वॉल के अंदर 5 से 6 मंज़िला विशाल सरकारी इमारतों का निर्माण कार्य चल रहा है।',
    descriptionEn: 'Past 50 fields on each side, down the west branch road behind a full perimeter boundary wall and gate rise 5–6 floor government buildings under construction.',
    x: -44.0,
    z: -120.0,
    discoverRadius: 16,
    warpX: -12.0,
    warpZ: -119.0,
    warpYaw: Math.PI / 2 - 0.1,
    accentColor: '#f97316',
    category: 'civic',
  },
  {
    id: 'csc-medical-iron',
    order: 12,
    titleHi: 'ऑनलाइन CSC · मेडिकल · लोहे की दुकान',
    titleEn: 'CSC, Medical & Iron Shop',
    subtitle: 'Left Side · After 25–25 Fields',
    descriptionHi: '25–25 खेतों के आगे बाईं ओर बड़ा मकान जिसमें ऑनलाइन CSC केंद्र, मेडिकल स्टोर और लोहे की दुकान है, और बगल में 4 कमरों का दो मंज़िला घर है।',
    descriptionEn: 'Past 25 fields on each side sits a left-side commercial house with an Online CSC center, Medical Store, and Iron Shop beside a 2-floor, 4-room house.',
    x: -8.0,
    z: -164.0,
    discoverRadius: 10.5,
    warpX: 0.5,
    warpZ: -155.5,
    warpYaw: 0.48,
    accentColor: '#4f46e5',
    category: 'shop',
  },
  {
    id: 'sharma-salon-ro',
    order: 13,
    titleHi: 'शर्मा श्रृंगार एवं जनरल स्टोर · सैलून · श्री राम RO',
    titleEn: 'Shringar · Salon · Shri Ram RO (3 Steps & Arch)',
    subtitle: 'Right Side · Big Gate, 3 Entry Steps & Tin Roof',
    descriptionHi: 'सामने बड़ा द्वार और 3 छोटी सीढ़ियों वाला लोहे की टिन-छत से ढका 3 कमरों का मकान: शर्मा श्रृंगार भवन एवं जनरल स्टोर, सैलून और श्री राम RO वॉटर प्लांट।',
    descriptionEn: 'Opposite the 4-room house stands a 3-room tin-roof building with a large front archway and 3 entry steps: Sharma Shringar & General Store, Salon, and Shri Ram RO Water Plant.',
    x: 8.0,
    z: -174.0,
    discoverRadius: 10.5,
    warpX: 1.8,
    warpZ: -179.5,
    warpYaw: -2.28,
    accentColor: '#e11d48',
    category: 'shop',
  },
  {
    id: 'kacha-transformer',
    order: 14,
    titleHi: 'कच्चा रास्ता एवं बिजली ट्रांसफार्मर',
    titleEn: 'Kacha Road & Transformer',
    subtitle: 'Right Branch Dirt Road · Left-Side Transformer',
    descriptionHi: 'दाईं ओर जाने वाला कच्चा रास्ता जिसके बाईं दिशा में गांव का बिजली ट्रांसफार्मर लगा है।',
    descriptionEn: 'A dirt branch road heading right off the main lane, with the village pole-mounted electrical transformer positioned on its left side.',
    x: 12.5,
    z: -194.0,
    discoverRadius: 11,
    warpX: 0.0,
    warpZ: -192.5,
    warpYaw: -Math.PI / 2 + 0.14,
    accentColor: '#d97706',
    category: 'civic',
  },
  {
    id: 'dih-baba-temple',
    order: 15,
    titleHi: 'डीह बाबा मंदिर (बड़ा प्रांगण व पेड़)',
    titleEn: 'Dih Baba Shrine & Wide Clearing',
    subtitle: 'Left Side · After 60–60 Fields & 30–30 Homes',
    descriptionHi: '60–60 खेतों के बाद 30–30 घरों की बस्ती के बीच बाईं दिशा में बड़ा सा खुला स्थान है, जहाँ घने पेड़ के नीचे ग्राम देवता डीह बाबा का पावन छोटा मंदिर है।',
    descriptionEn: 'Past 60 fields on each side, set inside a wide open clearing among 30–30 village houses, the small Dih Baba shrine rests beneath a sacred tree.',
    x: -12.0,
    z: -373.0,
    discoverRadius: 13.5,
    warpX: 0.0,
    warpZ: -358.0,
    warpYaw: 0.56,
    accentColor: '#f97316',
    category: 'temple',
  },
  {
    id: 'primary-school-koni',
    order: 16,
    titleHi: 'प्राथमिक विद्यालय कोनी',
    titleEn: 'Primary School Koni',
    subtitle: 'SE Corner Double Iron Gate · Boundary & Yard',
    descriptionHi: 'बाईं ओर तिरछी दिशा में पूरी बाउंड्री के साथ प्राथमिक विद्यालय कोनी स्थित है, जिसके दक्षिणी-पूरब कोने पर डबल लोहे का गेट, बड़ा सा पेड़ और खुला प्रांगण है।',
    descriptionEn: 'Set diagonally on the left inside a full boundary wall, Primary School Koni features a double iron gate at the south-east corner, a large shade tree, and a wide courtyard.',
    x: -14.0,
    z: -502.0,
    discoverRadius: 14.5,
    warpX: -2.0,
    warpZ: -483.5,
    warpYaw: 0.58,
    accentColor: '#ca8a04',
    category: 'school',
  },
  {
    id: 'community-toilet-fork',
    order: 17,
    titleHi: 'सामुदायिक शौचालय एवं पिपराइच मोड़',
    titleEn: 'Community Toilet & Y-Fork',
    subtitle: 'Village Road Passes Right · Pipraich Left',
    descriptionHi: 'बाएं पिपराइच मार्ग और दाएं कोनी गांव मार्ग के ठीक बीच में स्वच्छ सामुदायिक शौचालय है; शौचालय के दाएं दिशा से उत्तर की ओर गांव का रास्ता जाता है।',
    descriptionEn: 'Between Pipraich Road (left) and Koni Village Road (passing right, straight north) sits the community toilet leading into 15–15 village homes.',
    x: 4.0,
    z: -548.0,
    discoverRadius: 13.5,
    warpX: 0.2,
    warpZ: -518.5,
    warpYaw: -0.02,
    accentColor: '#0ea5e9',
    category: 'civic',
  },
  {
    id: 'panchayat-bhawan',
    order: 18,
    titleHi: 'पंचायत भवन कोनी व नीम-द्वार वाला घर',
    titleEn: 'Panchayat Bhawan & Neem-Gate House',
    subtitle: 'Left Side · Railing House, Neem Field & Gate',
    descriptionHi: '15–15 घरों के आगे बाईं ओर उत्तरमुखी 2 फ्लोर बड़ा घर है जिसके ऊपर रेलिंग लगी है और आगे बड़े फील्ड के बीच नीम का पेड़ है, फिर बाउंड्री व लोहे के गेट वाला पंचायत भवन कोनी है।',
    descriptionEn: 'Past 15 homes on each side stands a grand north-facing 2-floor house with rooftop railing and a neem tree centered in its open front field, followed by the walled Panchayat Bhawan Koni.',
    x: 6.5,
    z: -690.0,
    discoverRadius: 14.5,
    warpX: 16.0,
    warpZ: -673.0,
    warpYaw: 0.48,
    accentColor: '#16a34a',
    category: 'civic',
  },
  {
    id: 'sharma-niwas',
    order: 19,
    titleHi: 'शर्मा निवास व सामने 3 छोटे 2-फ्लोर घर (बिना दरवाजा)',
    titleEn: 'Sharma Niwas & 3 Window-Only Houses',
    subtitle: 'Cement-Brick Alley · 3 Doorless 2-Floor Houses Opposite',
    descriptionHi: 'दक्षिण गली में पूरब दिशा में पश्चिम मुखी 2 फ्लोर शर्मा निवास है और ठीक सामने (पश्चिम तरफ) 3 छोटे 2-फ्लोर घर बने हैं जिनमें केवल खिड़कियाँ हैं (कोई दरवाजा नहीं)।',
    descriptionEn: 'Across the cement-brick south alley sits 2-floor Sharma Niwas (east side), faced directly by 3 compact 2-floor houses with barred windows only and no front doors.',
    x: 80.0,
    z: -668.0,
    discoverRadius: 16.5,
    warpX: 72.0,
    warpZ: -679.5,
    warpYaw: Math.PI,
    accentColor: '#dc2626',
    category: 'civic',
  },
  {
    id: 'village-pond-drain',
    order: 20,
    titleHi: 'आधा तालाब (पूरब) · नाली · पश्चिम में 10–10 घर',
    titleEn: 'Shrunk East Pond & 10–10 West Homes',
    subtitle: 'Half-Size East Pond · Outfall Drain · 20 West Homes',
    descriptionHi: 'तालाब को आधा कर पूरब दिशा में बनाया गया है जहाँ सड़क की पतली नाली का पानी गिरता है, और पश्चिम के खाली हिस्से में 10–10 सुंदर घर बसे हैं।',
    descriptionEn: 'The village pond is half-sized and shifted east with roadside drain water flowing in, opening the west bank for 10–10 neat village homes.',
    x: 26.0,
    z: -764.0,
    discoverRadius: 24.0,
    warpX: 20.0,
    warpZ: -734.0,
    warpYaw: -0.22,
    accentColor: '#0284c7',
    category: 'civic',
  },
  {
    id: 'bholenath-shamshan',
    order: 21,
    titleHi: 'भोलेनाथ जी प्रतिमा · फील्ड व श्मशान घर',
    titleEn: 'Bholenath Statue & Shamshan Ghat',
    subtitle: 'Past Bridge Left · Cement-Brick River Path',
    descriptionHi: 'पुल पार कर बाईं दिशा में सीमेंट-ईंट रास्ते से नीचे नदी के किनारे विशाल बैठी हुई भोलेनाथ जी की मूर्ति है। आगे बड़ा फील्ड और दाईं ओर लोगों के बैठने हेतु श्मशान घर बना है।',
    descriptionEn: 'Down a cement-brick path left after Gorakhpur bridge stands a grand seated Lord Shiva statue beside the river, followed by an open field and a pillared Shamshan Ghat pavilion with seating benches.',
    x: -114.5,
    z: 22.0,
    discoverRadius: 17.0,
    warpX: -114.5,
    warpZ: 9.0,
    warpYaw: -2.62,
    accentColor: '#0ea5e9',
    category: 'temple',
  },
  {
    id: 'kasia-4lane-gantry',
    order: 22,
    titleHi: 'कसया 6-लेन हाइवे · जंगल कौड़िया व लखनऊ फ्लाईओवर',
    titleEn: 'Kasia 6-Lane Interchange & 4-Lane Flyover',
    subtitle: '↑ Kasia · ← Jungle Kauria · Lucknow →',
    descriptionHi: 'कसया 6-लेन हाइवे के ऊपर उत्तर-दक्षिण 4-लेन फ्लाईओवर बना है जो बाईं ओर जंगल कौड़िया (4-लेन रिंग रोड से जुड़ा) और दाईं ओर लखनऊ जाता है। बड़े लोहे के बोर्ड पर तीनों दिशाएँ लिखी हैं।',
    descriptionEn: 'A 4-lane elevated overpass crosses above the 6-lane divided Kasia highway, linking Jungle Kauria (north/left) and Lucknow (south/right), clearly marked on the overhead steel gantry.',
    x: 110.5,
    z: 0,
    discoverRadius: 18.0,
    warpX: 89.5,
    warpZ: 0,
    warpYaw: -Math.PI / 2,
    accentColor: '#16a34a',
    category: 'gate',
  },
  {
    id: 'west-kacha-buildings',
    order: 23,
    titleHi: 'बायां कच्चा रास्ता व 4 निर्माणाधीन बिल्डिंग',
    titleEn: 'West Kacha Road & 4-Floor Towers',
    subtitle: 'Opposite East Kacha Rd · 4 Under-Construction Buildings',
    descriptionHi: 'दाएं कच्चे रास्ते के ठीक सामने बाईं ओर जाने वाले कच्चे रास्ते के अंत में 4 मंजिला 4 निर्माणाधीन बिल्डिंग बन रही हैं।',
    descriptionEn: 'Directly opposite the east Kacha road, a dirt branch road heading west leads to four 4-floor buildings under construction.',
    x: -54.0,
    z: -194.0,
    discoverRadius: 16.0,
    warpX: -12.0,
    warpZ: -194.0,
    warpYaw: Math.PI / 2 - 0.08,
    accentColor: '#ea580c',
    category: 'civic',
  },
  {
    id: 'hanuman-sadhu-kuti',
    order: 24,
    titleHi: 'हनुमान जी प्रतिमा · साधु बाबा कुटी व फूल के पेड़',
    titleEn: 'Hanuman Ji Statue & Sadhu Baba Hut',
    subtitle: 'Before River Left · East-Facing · Flowering Trees',
    descriptionHi: 'गोरखपुर रोड पर नदी से पहले बाईं दिशा में पूरब की ओर मुखी छोटे से हनुमान जी की मूर्ति है, पीछे साधु बाबा की झोपड़ी (कुटी) है और अगल-बगल रंग-बिरंगे फूलों के पेड़ हैं।',
    descriptionEn: 'Just before the Gorakhpur river on the left sits a humble east-facing Hanuman Ji statue with golden gada, backed by Sadhu Baba’s thatched hut to the west and surrounded by flowering trees.',
    x: -51.0,
    z: 15.0,
    discoverRadius: 14.0,
    warpX: -41.5,
    warpZ: 15.0,
    warpYaw: Math.PI / 2,
    accentColor: '#f97316',
    category: 'temple',
  },
  {
    id: 'kali-mata-mandir',
    order: 25,
    titleHi: 'काली माता जी मंदिर · पिपराइच सीमेंट-ईंट मार्ग',
    titleEn: 'Kali Mata Mandir & Pipraich Brick Link',
    subtitle: 'Pond North · Between 2 Homes · East-Facing',
    descriptionHi: 'तालाब के उत्तर दिशा में 2 घरों के बीच पूरब मुखी काली माता जी का मंदिर बना है, और यहीं से पिपराइच मार्ग तक सीमेंट-ईंट वाली रोड जाती है जिसके अगल-बगल 15–15 घर (बिना खेत के) और मुख्य पिपराइच रोड पर 80–80 घर व पेड़ हैं।',
    descriptionEn: 'On the north edge of the village pond between two houses stands the east-facing Kali Mata Mandir, linked west to Pipraich Road by a cement-brick road lined with 15–15 side houses (no fields) meeting the 80–80 Pipraich homes.',
    x: 16.0,
    z: -790.0,
    discoverRadius: 15.0,
    warpX: 23.6,
    warpZ: -790.0,
    warpYaw: Math.PI / 2,
    accentColor: '#dc2626',
    category: 'temple',
  },
  {
    id: 'gupta-janseva',
    order: 26,
    titleHi: 'गुप्ता जनसेवा केन्द्र (2 फ्लोर कोने का मकान)',
    titleEn: 'Gupta Jan Seva Kendra (Pipraich Rd)',
    subtitle: 'Pipraich Rd Left Corner · 1-Room CSC Shop',
    descriptionHi: 'पिपराइच मार्ग पर आगे बाईं तरफ कोने में एक बड़ा 2 फ्लोर का मकान है, जिसके नीचे एक कमरे में गुप्ता जनसेवा केन्द्र (CSC व ऑनलाइन सेवा) की दुकान है।',
    descriptionEn: 'On the left corner along Pipraich Road sits a large 2-floor corner house featuring the ground-floor Gupta Jan Seva Kendra (CSC / online service shop).',
    x: -60.0,
    z: -585.0,
    discoverRadius: 14.0,
    warpX: -49.8,
    warpZ: -593.1,
    warpYaw: 0.68 + Math.PI / 2,
    accentColor: '#2563eb',
    category: 'shop',
  },
  {
    id: 'ring-highway-overpass',
    order: 27,
    titleHi: '4-लेन रिंग रोड · कार, ऑटो व बस स्टॉप (500–500 खेत)',
    titleEn: 'North 4-Lane Ring Highway & Bus Stop',
    subtitle: 'Pipraich -> Jungle Kauria -> Kasia · Cars & Autos',
    descriptionHi: 'पिपराइच मार्ग से उत्तर में पूरब-पश्चिम 4-लेन रोड जंगल कौड़िया होते हुए कसया 4-लेन फ्लाईओवर से जुड़ता है। अगल-बगल दूर-दूर तक खेत और पेड़ हैं, सड़क पर कार व ऑटो चलते हैं और बस स्टॉप पर लोग हाथ उठाकर बस रोक रहे हैं।',
    descriptionEn: 'North past Pipraich Road runs an east-west 4-lane highway connecting to Jungle Kauria and the Kasia overpass, framed by vast farmland with moving cars, auto-rickshaws, and villagers waving for a bus.',
    x: -24.0,
    z: -842.0,
    discoverRadius: 20.0,
    warpX: -32.0,
    warpZ: -832.2,
    warpYaw: -1.32,
    accentColor: '#0284c7',
    category: 'civic',
  },
  {
    id: 'pipraich-underpass',
    order: 28,
    titleHi: 'जंगल कौड़िया अंडरपास (पिपराइच मार्ग)',
    titleEn: 'Jungle Kauria Underpass (Pipraich Rd)',
    subtitle: '4-Lane Overhead · Pipraich Road Passes Below',
    descriptionHi: 'पिपराइच मार्ग आगे उत्तर जाकर जंगल कौड़िया 4-लेन अंडरपास के नीचे से सीधे पिपराइच की ओर निकल जाता है, जहाँ ऊपर पूरब-पश्चिम 4-लेन रोड जाता है।',
    descriptionEn: 'Extended Pipraich Road continues north straight underneath the elevated east-west 4-lane Jungle Kauria highway bridge.',
    x: -176.1,
    z: -842.0,
    discoverRadius: 20.0,
    warpX: -176.1,
    warpZ: -815.0,
    warpYaw: 0.0,
    accentColor: '#16a34a',
    category: 'gate',
  },
];

export const DIYA_PICKUPS: DiyaPickupDef[] = [
  { id: 'diya-1', x: -4.2, z: 14.5, label: 'Temple Courtyard Diya' },
  { id: 'diya-2', x: 12.5, z: 18.0, label: 'Orchard Diya' },
  { id: 'diya-3', x: 0.0, z: -50.0, label: 'First Fields Diya' },
  { id: 'diya-4', x: -30.0, z: -120.0, label: 'Tower Road Diya' },
  { id: 'diya-5', x: 0.0, z: -140.0, label: 'Mid Fields Diya' },
  { id: 'diya-6', x: 18.0, z: -194.0, label: 'Kacha Road Diya' },
  { id: 'diya-7', x: 0.0, z: -242.0, label: '40-40 Fields Diya' },
  { id: 'diya-8', x: 16.0, z: -740.0, label: 'Village Pond Bank Diya' },
];

/**
 * Axis-aligned collision boxes matching 3D buildings so players never clip walls
 * while keeping all roads, branch lanes, and exploration areas smoothly walkable.
 */
export const COLLIDERS: ColliderBox[] = [
  // Highway Chai, Samosa, Paan, Fruit stalls (both sides of highway)
  { id: 'stall-w-chai', minX: -17.5, maxX: -11.5, minZ: -11.5, maxZ: -7.5 },
  { id: 'stall-w-samosa', minX: -24.5, maxX: -18.5, minZ: -11.5, maxZ: -7.5 },
  { id: 'stall-w-fruit', minX: -31.5, maxX: -25.5, minZ: -11.5, maxZ: -7.5 },
  { id: 'stall-e-paan', minX: 11.5, maxX: 17.5, minZ: -11.5, maxZ: -7.5 },
  { id: 'stall-e-chai', minX: 18.5, maxX: 24.5, minZ: -11.5, maxZ: -7.5 },
  { id: 'stall-e-fruit', minX: 25.5, maxX: 31.5, minZ: -11.5, maxZ: -7.5 },
  { id: 'stall-sw-samosa', minX: -19.5, maxX: -13.5, minZ: 7.5, maxZ: 11.2 },
  { id: 'stall-sw-fruit', minX: -26.5, maxX: -20.5, minZ: 7.5, maxZ: 11.2 },
  { id: 'stall-se-paan', minX: 13.5, maxX: 19.5, minZ: 7.5, maxZ: 11.2 },
  { id: 'stall-se-fruit', minX: 20.5, maxX: 26.5, minZ: 7.5, maxZ: 11.2 },

  // Prominent roadside bust shrine (half-body statue) across highway before descending to temples
  { id: 'bust-shrine', minX: -7.4, maxX: -3.8, minZ: 7.4, maxZ: 10.6 },

  // Gorakhpur highway bridge side parapets (player walks smoothly along bridge deck)
  { id: 'bridge-rail-n', minX: -104, maxX: -60, minZ: -6.6, maxZ: -5.6 },
  { id: 'bridge-rail-s', minX: -104, maxX: -60, minZ: 5.6, maxZ: 6.6 },

  // Small east-facing Hanuman Ji shrine & Sadhu Baba hut just before the river (south/left side)
  { id: 'hanuman-shrine', minX: -53.2, maxX: -48.8, minZ: 12.6, maxZ: 17.4 },
  { id: 'sadhu-hut', minX: -59.8, maxX: -55.0, minZ: 12.2, maxZ: 17.8 },

  // Kali Mata Mandir (North of pond between 2 houses, facing East +X)
  { id: 'kali-mata-temple', minX: 12.2, maxX: 19.6, minZ: -793.8, maxZ: -786.2 },
  // Gupta Jan Seva Kendra 2-floor corner house (left/SW corner on Pipraich Road)
  { id: 'gupta-janseva-2fl', minX: -65.0, maxX: -55.0, minZ: -589.6, maxZ: -580.4 },

  // Seated Bholenath statue river ghat platform & Shamshan Ghat pavilion (south-west past bridge)
  { id: 'bholenath-ghat', minX: -108.6, maxX: -100.4, minZ: 16.4, maxZ: 24.6 },
  { id: 'shamshan-pavilion', minX: -138.2, maxX: -126.8, minZ: 30.2, maxZ: 37.8 },

  // Kasia 6-lane overhead gantry pillars & raised center median divider
  { id: 'kasia-gantry-n', minX: 109.7, maxX: 111.3, minZ: -15.8, maxZ: -14.2 },
  { id: 'kasia-gantry-s', minX: 109.7, maxX: 111.3, minZ: 14.2, maxZ: 15.8 },
  { id: 'kasia-median', minX: 110.0, maxX: 204.0, minZ: -0.75, maxZ: 0.75 },

  // West Kacha Road (z=-194, opposite East Kacha Rd) 4 under-construction 4-floor buildings
  { id: 'wk-bldg-1', minX: -63.0, maxX: -53.0, minZ: -187.0, maxZ: -177.0 },
  { id: 'wk-bldg-2', minX: -79.0, maxX: -69.0, minZ: -187.0, maxZ: -177.0 },
  { id: 'wk-bldg-3', minX: -63.0, maxX: -53.0, minZ: -211.0, maxZ: -201.0 },
  { id: 'wk-bldg-4', minX: -79.0, maxX: -69.0, minZ: -211.0, maxZ: -201.0 },

  // IndianOil Petrol Pump office, islands & monolith totem (North side of Kasia Rd, open field)
  { id: 'indianoil-office', minX: 47.0, maxX: 61.0, minZ: -31.0, maxZ: -25.8 },
  { id: 'indianoil-island-1', minX: 48.0, maxX: 52.0, minZ: -20.5, maxZ: -17.5 },
  { id: 'indianoil-island-2', minX: 56.0, maxX: 60.0, minZ: -20.5, maxZ: -17.5 },
  { id: 'indianoil-totem', minX: 39.8, maxX: 41.2, minZ: -9.8, maxZ: -8.2 },

  // Aman Mobile 2-floor house (Kasia Rd east past IndianOil pump)
  { id: 'aman-mobile-house', minX: 77.2, maxX: 86.8, minZ: -21.2, maxZ: -11.8 },

  // Small roadside hut opposite Koni Tiraha beside temple steps
  { id: 'mini-hut-tiraha', minX: 6.2, maxX: 10.6, minZ: 10.6, maxZ: 13.8 },

  // Temples across highway (center-front 4-cornered mud hut, 3 temples behind at z=32..34)
  { id: 'temple-mud-hut', minX: -3.6, maxX: 3.6, minZ: 15.6, maxZ: 22.8 },
  { id: 'temple-shiv', minX: 7.4, maxX: 14.6, minZ: 28.2, maxZ: 35.8 },
  { id: 'temple-chhatri', minX: -3.5, maxX: 3.5, minZ: 30.5, maxZ: 37.5 },
  { id: 'temple-shani', minX: -14.6, maxX: -7.4, minZ: 28.2, maxZ: 35.8 },

  // Entrance market shops (tin-roof chai-samosa with tables/chairs right before Neeraj Mobile!)
  { id: 'tin-chai-samosa', minX: 5.5, maxX: 10.6, minZ: -13.9, maxZ: -8.7 },
  { id: 'neeraj-mobile', minX: 6.6, maxX: 13.3, minZ: -20.2, maxZ: -14.6 },
  { id: 'market-e2', minX: 6.6, maxX: 13.3, minZ: -26.0, maxZ: -20.4 },
  { id: 'market-w1', minX: -13.3, maxX: -6.6, minZ: -17.0, maxZ: -10.8 },
  { id: 'market-w2', minX: -13.3, maxX: -6.6, minZ: -23.5, maxZ: -17.8 },

  // Single-pole iron gate pillar (RIGHT side only!)
  { id: 'single-gate-pole', minX: 3.9, maxX: 5.3, minZ: -28.7, maxZ: -27.3 },

  // Intro houses just past the single-pole gate
  { id: 'intro-house-w1', minX: -13.4, maxX: -6.8, minZ: -36.5, maxZ: -30.5 },
  { id: 'intro-house-e1', minX: 6.8, maxX: 13.4, minZ: -36.5, maxZ: -30.5 },

  // Multi-shop big house (Gym · Online Class · Carpenter on RIGHT/East, set back for large front field) & West neighbor
  { id: 'multi-shop-house', minX: 11.6, maxX: 20.8, minZ: -77.5, maxZ: -62.5 },
  { id: 'neighbor-west-gym', minX: -13.4, maxX: -6.8, minZ: -74.5, maxZ: -65.5 },

  // Sunny Kirana (West) & Hardware Store + neighbor house (East)
  { id: 'sunny-kirana', minX: -13.5, maxX: -6.4, minZ: -88.5, maxZ: -79.5 },
  { id: 'hardware-store', minX: 6.4, maxX: 13.8, minZ: -88.5, maxZ: -79.5 },
  { id: 'hardware-neighbor', minX: 15.4, maxX: 22.2, minZ: -87.4, maxZ: -80.6 },

  // 5 Giant Under-Construction Buildings (5-6 floors) along West Branch Road (z=-120)
  { id: 'tower-1', minX: -52, maxX: -39, minZ: -114, maxZ: -102 },
  { id: 'tower-2', minX: -68, maxX: -55, minZ: -114, maxZ: -102 },
  { id: 'tower-3', minX: -84, maxX: -71, minZ: -126, maxZ: -114 },
  { id: 'tower-4', minX: -52, maxX: -39, minZ: -138, maxZ: -126 },
  { id: 'tower-5', minX: -68, maxX: -55, minZ: -138, maxZ: -126 },
  // Full perimeter boundary wall around the 5 under-construction government towers (east gate open at z=-124.5..-115.5)
  { id: 'tower-wall-n', minX: -88.4, maxX: -31.6, minZ: -143.4, maxZ: -142.6 },
  { id: 'tower-wall-s', minX: -88.4, maxX: -31.6, minZ: -97.4, maxZ: -96.6 },
  { id: 'tower-wall-w', minX: -88.4, maxX: -87.6, minZ: -143.4, maxZ: -96.6 },
  { id: 'tower-wall-en', minX: -32.4, maxX: -31.6, minZ: -143.4, maxZ: -124.5 },
  { id: 'tower-wall-es', minX: -32.4, maxX: -31.6, minZ: -115.5, maxZ: -96.6 },

  // West-side Big House (Online CSC · Medical · Iron Shop) & 2-Floor 4-Room House
  { id: 'csc-medical-iron', minX: -14.6, maxX: -6.6, minZ: -171.5, maxZ: -156.5 },
  { id: 'four-room-house', minX: -14.0, maxX: -6.8, minZ: -185.0, maxZ: -173.0 },

  // East-side Tin-Roof 3-Bay House (Sharma Shringar · Salon · RO Water Plant) set slightly back for small front field
  { id: 'three-bay-east', minX: 8.2, maxX: 16.4, minZ: -181.5, maxZ: -166.5 },

  // Electrical Transformer platform (Left / North edge of Kacha Road)
  { id: 'kacha-transformer', minX: 11.2, maxX: 14.0, minZ: -200.2, maxZ: -196.8 },

  // Big 2-floor house on LEFT (West) past Kacha Road before 40–40 fields
  { id: 'big-2fl-left-kacha', minX: -16.2, maxX: -6.8, minZ: -214.0, maxZ: -202.0 },

  // 30–30 houses set BACK from road, wide open Dih Baba clearing on west (z=-362..-384)
  { id: 'mohalla30-w-south', minX: -16.9, maxX: -10.3, minZ: -361.0, maxZ: -271.0 },
  { id: 'dih-baba-shrine', minX: -15.0, maxX: -9.2, minZ: -376.0, maxZ: -370.0 },
  { id: 'mohalla30-w-north', minX: -16.9, maxX: -10.3, minZ: -468.5, maxZ: -384.5 },
  { id: 'mohalla30-e', minX: 10.3, maxX: 16.9, minZ: -468.5, maxZ: -271.0 },

  // 2–2 houses just before Primary School Koni (matching wider setback)
  { id: 'pair2-w', minX: -16.9, maxX: -10.3, minZ: -487.5, maxZ: -473.0 },
  { id: 'pair2-e', minX: 10.3, maxX: 16.9, minZ: -487.5, maxZ: -473.0 },

  // Primary School Koni (DIAGONALLY angled on LEFT inside wider boundary wall + South double gate)
  { id: 'school-building', minX: -26.5, maxX: -9.2, minZ: -514.0, maxZ: -491.0 },

  // Community Toilet (between NW Pipraich Road and RIGHT-side North Village Road x=+16)
  { id: 'community-toilet', minX: 1.2, maxX: 6.8, minZ: -551.2, maxZ: -544.8 },

  // Inner Village Mohalla: 15–15 houses flanking x=+16 (from z=-555 to z=-639)
  { id: 'mohalla-w-15', minX: 3.0, maxX: 9.6, minZ: -642.0, maxZ: -552.0 },
  { id: 'mohalla-e-15', minX: 22.4, maxX: 29.0, minZ: -642.0, maxZ: -552.0 },

  // North-facing big house with neem tree centered in grand gate + flanking neighbor houses
  { id: 'neem-gate-house', minX: -3.2, maxX: 7.6, minZ: -662.5, maxZ: -653.5 },
  { id: 'neem-neighbors', minX: -12.0, maxX: -5.2, minZ: -671.0, maxZ: -654.0 },

  // Panchayat Bhawan (LEFT / West side inside boundary wall with front gate at z=-690)
  { id: 'panchayat-bhawan', minX: -3.2, maxX: 9.2, minZ: -698.0, maxZ: -682.0 },

  // East Branch Road off Panchayat (z=-690): 10 small houses (5 North + 5 South), big 2-floor North
  { id: 'east-row-n5', minX: 24.5, maxX: 61.5, minZ: -686.0, maxZ: -679.5 },
  { id: 'east-row-s5', minX: 24.5, maxX: 61.5, minZ: -700.5, maxZ: -694.0 },
  { id: 'east-big-2fl', minX: 78.0, maxX: 90.0, minZ: -705.5, maxZ: -695.5 },

  // South Alley (x=72): 1-2 floor entry house + East-side 2-Floor Sharma Niwas + 2 side houses + 3 window-only front houses (West)
  { id: 'alley-entry-house', minX: 75.5, maxX: 81.7, minZ: -685.6, maxZ: -679.6 },
  { id: 'sharma-niwas-2fl', minX: 76.8, maxX: 86.6, minZ: -674.5, maxZ: -661.5 },
  { id: 'sharma-side-1', minX: 78.0, maxX: 84.4, minZ: -659.0, maxZ: -652.8 },
  { id: 'sharma-side-2', minX: 78.0, maxX: 84.4, minZ: -650.2, maxZ: -644.0 },
  { id: 'sharma-front-1', minX: 60.2, maxX: 66.2, minZ: -677.6, maxZ: -672.0 },
  { id: 'sharma-front-2', minX: 60.2, maxX: 66.2, minZ: -670.8, maxZ: -665.2 },
  { id: 'sharma-front-3', minX: 60.2, maxX: 66.2, minZ: -664.0, maxZ: -658.4 },

  // Shrunk East-side Village Pond water basin (half size, shifted East)
  { id: 'village-pond-water', minX: 17.0, maxX: 35.0, minZ: -773.0, maxZ: -755.0 },
];
