import { getDb } from "./db";
import { ensureDefaultAdmin } from "./auth";

let seeded = false;

export function ensureSeeded(): void {
  if (seeded) return;
  const db = getDb();
  ensureDefaultAdmin();

  const menuCount = (
    db.prepare("SELECT COUNT(*) as c FROM menu_items").get() as { c: number }
  ).c;

  if (menuCount === 0) {
    const insertMenu = db.prepare(`
      INSERT INTO menu_items (
        name_en, name_te, category, description_en, description_te,
        price_label, is_veg, is_popular, is_available, image_url, image_verified, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const items: Array<[string, string, string, string, string, string, number, number, number, string, number, number]> = [
      [
        "Chicken Fry Biryani",
        "చికెన్ ఫ్రై బిర్యానీ",
        "Chicken Biryani",
        "Fragrant long-grain saffron basmati rice layered with crisp spiced Andhra-style fried chicken pieces, caramelized onions, and fresh mint. (Preliminary listing)",
        "సువాసనభరితమైన బాస్మతీ అన్నంతో కరకరలాడే ఆంధ్రా చికెన్ ఫ్రై ముక్కలు, వేయించిన ఉల్లిపాయలు మరియు పుదీనాతో. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/chicken-fry-biryani.jpg", 0, 1
      ],
      [
        "Chicken Dum Biryani",
        "చికెన్ దమ్ బిర్యానీ",
        "Chicken Biryani",
        "Slow-cooked dum biryani with tender marinated chicken, aromatic whole spices, and saffron-infused basmati rice. (Preliminary listing)",
        "మసాలాలతో ఊరబెట్టిన కోడి మాంసం, సుగంధ ద్రవ్యాలు మరియు కుంకుమపువ్వు బాస్మతీ అన్నంతో దమ్ వంటకం. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/hero-feast.jpg", 0, 2
      ],
      [
        "Mutton Dum Biryani",
        "మటన్ దమ్ బిర్యానీ",
        "Mutton Biryani",
        "Succulent bone-in mutton slow-braised in traditional spices and sealed under fragrant basmati rice. (Preliminary listing)",
        "సంప్రదాయ మసాలాలతో నెమ్మదిగా ఉడికించిన మటన్ మరియు సువాసనగల బాస్మతీ అన్నం. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/hero-feast.jpg", 0, 3
      ],
      [
        "Chicken Majestic",
        "చికెన్ మెజెస్టిక్",
        "Chicken Starters",
        "Signature Hyderabadi-Andhra dry starter of tender chicken strips tossed with curry leaves, green chilies, garlic, and toasted sesame. (Preliminary listing)",
        "కరివేపాకు, పచ్చిమిర్చి, వెల్లుల్లి మరియు నువ్వులతో వేయించిన మృదువైన చికెన్ స్టార్టర్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/chicken-majestic.jpg", 0, 4
      ],
      [
        "Chicken Lollipop",
        "చికెన్ లాలీపాప్",
        "Chicken Starters",
        "Crispy frenched chicken winglets glazed in a tangy spiced Indo-Chinese reduction. (Preliminary listing)",
        "కారంగా మరియు రుచికరంగా ఉండే ఇండో-చైనీస్ సాస్‌లో వేయించిన చికెన్ లాలీపాప్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 0, 1, "/images/food/chinese-indo-feast.jpg", 0, 5
      ],
      [
        "Dragon Chicken",
        "డ్రాగన్ చికెన్",
        "Chinese Food",
        "Crisp chicken tossed with roasted cashews, dried red chilies, bell peppers, and glossy smoky glaze. (Preliminary listing)",
        "జీడిపప్పు, ఎండుమిర్చి మరియు క్యాప్సికమ్‌తో వేయించిన కరకరలాడే డ్రాగన్ చికెన్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/chinese-indo-feast.jpg", 0, 6
      ],
      [
        "Tandoori Pomfret",
        "తందూరి పాంఫ్రెట్",
        "Seafood",
        "Whole coastal silver pomfret marinated in smoky crimson tandoori spices and charred in the clay oven. (Preliminary listing)",
        "తందూరి మసాలాలతో ఊరబెట్టి బొగ్గుల పొయ్యిపై కాల్చిన తాజా సముద్రపు పాంఫ్రెట్ చేప. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/tandoori-pomfret.jpg", 0, 7
      ],
      [
        "Apollo Fish",
        "అపోలో ఫిష్",
        "Seafood",
        "Boneless coastal fish fillets pan-tossed with spiced yogurt glaze, curry leaves, and cracked black pepper. (Preliminary listing)",
        "కరివేపాకు మరియు మిరియాల మసాలాతో వేయించిన బోన్‌లెస్ చేప ముక్కలు. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/tandoori-pomfret.jpg", 0, 8
      ],
      [
        "Vanjaram Fry",
        "వంజరం ఫ్రై",
        "Seafood",
        "Visakhapatnam coastal favorite seer fish steaks seared crisp with turmeric, chili, and coastal masala. (Preliminary listing)",
        "పసుపు, కారం మరియు తీరప్రాంత మసాలాలతో వేయించిన తాజా వంజరం చేప ముక్కలు. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 0, 1, "/images/food/tandoori-pomfret.jpg", 0, 9
      ],
      [
        "Gongura Chicken Curry",
        "గోంగూర చికెన్ కర్రీ",
        "Indian Curries",
        "Tangy Andhra sorrel leaves simmered with tender chicken and aromatic roasted spices. (Preliminary listing)",
        "పుల్లని గోంగూర ఆకులు మరియు మసాలాలతో వండిన ఆంధ్రా ప్రత్యేక చికెన్ కూర. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/north-indian-feast.jpg", 0, 10
      ],
      [
        "Butter Chicken",
        "బటర్ చికెన్",
        "Indian Curries",
        "Char-grilled tandoori chicken simmered in a velvety tomato, butter, and kasuri methi gravy. (Preliminary listing)",
        "టమాటా, వెన్న మరియు కసూరి మేతితో చేసిన మృదువైన గ్రేవీలో తందూరి చికెన్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 1, 1, "/images/food/north-indian-feast.jpg", 0, 11
      ],
      [
        "Dal Tadka",
        "దాల్ తడ్కా",
        "Vegetarian Food",
        "Yellow lentils slow-simmered and finished with a sizzling tempering of ghee, cumin, garlic, and red chilies. (Preliminary listing)",
        "నెయ్యి, జీలకర్ర, వెల్లుల్లి మరియు ఎండుమిర్చి తాలింపుతో చేసిన రుచికరమైన పప్పు. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        1, 0, 1, "/images/food/north-indian-feast.jpg", 0, 12
      ],
      [
        "Chicken Fried Rice",
        "చికెన్ ఫ్రైడ్ రైస్",
        "Rice and Noodles",
        "Wok-tossed long-grain rice with diced chicken, egg, spring onions, and toasted soy aromatics. (Preliminary listing)",
        "చికెన్ ముక్కలు, గుడ్డు మరియు ఉల్లికాడలతో వోక్‌లో వేయించిన ఫ్రైడ్ రైస్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 0, 1, "/images/food/chinese-indo-feast.jpg", 0, 13
      ],
      [
        "Schezwan Chicken Noodles",
        "షెజ్వాన్ చికెన్ నూడుల్స్",
        "Rice and Noodles",
        "Hand-tossed noodles wok-seared with fiery house-style Schezwan chili paste, chicken, and crisp vegetables. (Preliminary listing)",
        "కారం షెజ్వాన్ సాస్, చికెన్ మరియు కూరగాయలతో వేయించిన నూడుల్స్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        0, 0, 1, "/images/food/chinese-indo-feast.jpg", 0, 14
      ],
      [
        "Garlic Naan",
        "గార్లిక్ నాన్",
        "Indian Breads",
        "Hand-stretched tandoori flatbread blistered in the clay oven, brushed with roasted garlic butter and coriander. (Preliminary listing)",
        "తందూరి బట్టీలో కాల్చి వెల్లుల్లి వెన్న మరియు కొత్తిమీర రాసిన మృదువైన నాన్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        1, 1, 1, "/images/food/north-indian-feast.jpg", 0, 15
      ],
      [
        "Fresh Lime Soda",
        "ఫ్రెష్ లైమ్ సోడా",
        "Beverages",
        "Refreshing Visakhapatnam coastal cooler with hand-pressed lime, chilled sparkling soda, and sweet or salted finish. (Preliminary listing)",
        "తాజా నిమ్మరసం మరియు చల్లని సోడాతో తయారు చేసిన రిఫ్రెషింగ్ పానీయం. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        1, 0, 1, "", 0, 16
      ],
      [
        "Gulab Jamun",
        "గులాబ్ జామూన్",
        "Desserts",
        "Warm golden khoya dumplings steeped in cardamom and rose-water saffron syrup. (Preliminary listing)",
        "ఏలకులు మరియు కుంకుమపువ్వు పాకంలో నానబెట్టిన వేడి గులాబ్ జామూన్. (ప్రాథమిక జాబితా)",
        "₹ — (Confirm Price)",
        1, 0, 1, "", 0, 17
      ],
    ];

    for (const item of items) {
      insertMenu.run(...item);
    }
  }

  const galleryCount = (
    db.prepare("SELECT COUNT(*) as c FROM gallery_items").get() as { c: number }
  ).c;

  if (galleryCount === 0) {
    const insertGallery = db.prepare(`
      INSERT INTO gallery_items (title_en, title_te, category, description_en, image_url, is_verified_authentic)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const galleryEntries: Array<[string, string, string, string, string, number]> = [
      [
        "Royal Copper Handi Feast",
        "రాయల్ బిర్యానీ విందు",
        "Biryani",
        "Illustrative culinary concept: Slow-cooked saffron biryani served with traditional accompaniments. Upload verified Hotel Kamat photos in Admin.",
        "/images/food/hero-feast.jpg",
        0,
      ],
      [
        "Andhra Chicken Fry Biryani",
        "ఆంధ్రా చికెన్ ఫ్రై బిర్యానీ",
        "Biryani",
        "Illustrative culinary concept: Crisp spiced chicken pieces layered over aromatic saffron basmati rice.",
        "/images/food/chicken-fry-biryani.jpg",
        0,
      ],
      [
        "Chicken Majestic Platter",
        "చికెన్ మెజెస్టిక్",
        "Chicken Starters",
        "Illustrative culinary concept: Curry-leaf tempered chicken strips finished with toasted sesame.",
        "/images/food/chicken-majestic.jpg",
        0,
      ],
      [
        "Charred Tandoori Pomfret",
        "తందూరి పాంఫ్రెట్",
        "Seafood",
        "Illustrative culinary concept: Whole coastal pomfret marinated in smoky tandoori spices.",
        "/images/food/tandoori-pomfret.jpg",
        0,
      ],
      [
        "North Indian Copper Kadai",
        "నార్త్ ఇండియన్ వంటకాలు",
        "Atmosphere",
        "Illustrative culinary concept: Velvety Butter Chicken paired with blistered Garlic Naan.",
        "/images/food/north-indian-feast.jpg",
        0,
      ],
      [
        "Indo-Chinese Wok Craft",
        "ఇండో-చైనీస్ వంటకాలు",
        "Chicken Starters",
        "Illustrative culinary concept: Glossy Dragon Chicken & wok-tossed Schezwan Noodles.",
        "/images/food/chinese-indo-feast.jpg",
        0,
      ],
    ];

    for (const entry of galleryEntries) {
      insertGallery.run(...entry);
    }
  }

  const settingsDefaults: Record<string, string> = {
    hero_image: "/images/food/hero-feast.jpg",
    hero_title_en: "HOTEL KAMAT",
    hero_title_te: "హోటల్ కామత్",
    hero_tagline_en: "A Taste Worth Remembering.",
    hero_tagline_te: "ప్రతి రుచిలో ఒక ప్రత్యేక అనుభూతి.",
    hero_intro_en:
      "A celebrated culinary destination in Visakhapatnam, Andhra Pradesh — bringing together aromatic Biryanis, coastal Seafood, North Indian classics, and Indo-Chinese favorites for families and food lovers.",
    hero_intro_te:
      "విశాఖపట్నం, ఆంధ్రప్రదేశ్‌లో కుటుంబాలు మరియు భోజన ప్రియుల కోసం సువాసనగల బిర్యానీలు, తీరప్రాంత సీఫుడ్, నార్త్ ఇండియన్ మరియు చైనీస్ వంటకాలను అందించే విశిష్ట రెస్టారెంట్.",
    about_en:
      "Located in the coastal city of Visakhapatnam, Andhra Pradesh, Hotel Kamat is a welcoming dining destination for families, travelers, and food enthusiasts. Our kitchen brings together four beloved culinary traditions under one roof: aromatic Andhra & Hyderabadi-style Biryanis, fresh coastal Seafood, rich North Indian curries and tandoor breads, and bold Indo-Chinese wok dishes.",
    about_te:
      "ఆంధ్రప్రదేశ్‌లోని విశాఖపట్నం తీర నగరంలో ఉన్న హోటల్ కామత్ కుటుంబాలు మరియు ఆహార ప్రియులకు ఒక ఆహ్లాదకరమైన భోజన గమ్యస్థానం. మా వంటశాల బిర్యానీలు, తాజా సీఫుడ్, నార్త్ ఇండియన్ కర్రీలు మరియు చైనీస్ వంటకాలను ఒకే చోట అందిస్తుంది.",
    promo_banner_enabled: "true",
    promo_banner_en:
      "Preliminary Digital Menu — Prices & exact dining hours are being finalized with Hotel Kamat management.",
    promo_banner_te:
      "ప్రాథమిక డిజిటల్ మెనూ — ధరలు మరియు సమయాలు హోటల్ కామత్ యాజమాన్యంతో నిర్ధారించబడుతున్నాయి.",
    phone: "",
    whatsapp: "",
    address_en:
      "Visakhapatnam, Andhra Pradesh, India (Exact street address to be confirmed by management)",
    address_te:
      "విశాఖపట్నం, ఆంధ్రప్రదేశ్, భారతదేశం (ఖచ్చితమైన చిరునామా యాజమాన్యంచే నిర్ధారించబడుతుంది)",
    opening_hours_en: "Closes at 10:30 PM (Opening time & daily schedule to be confirmed)",
    opening_hours_te: "రాత్రి 10:30 గంటలకు మూసివేయబడుతుంది (పూర్తి సమయాలు నిర్ధారించబడాలి)",
    google_maps_url:
      "https://www.google.com/maps/search/?api=1&query=Hotel+Kamat+Visakhapatnam+Andhra+Pradesh",
    google_reviews_url:
      "https://www.google.com/maps/search/?api=1&query=Hotel+Kamat+Visakhapatnam+Andhra+Pradesh",
    instagram_url: "",
    facebook_url: "",
    phonepe_qr_image: "",
    phonepe_upi_id: "",
    booking_advance_amount: "To be confirmed with restaurant",
    payment_instructions:
      "Scan the Hotel Kamat PhonePe QR code, complete payment, and enter your 12-digit UPI / UTR Transaction ID below for instant admin verification.",
  };

  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)"
  );
  for (const [k, v] of Object.entries(settingsDefaults)) {
    insertSetting.run(k, v);
  }

  seeded = true;
}
