// Verified content for Three by Eva.
// Everything below was taken from threebyeva.com (audited 29 Nov 2026) unless
// marked EDITORIAL (section headlines supplied in the redesign brief) or
// CONFIRM (a business detail the team must confirm before launch).

export const site = {
  name: "Three by Eva",
  origin: "https://threebyeva.com",
  // Where WooCommerce (cart, checkout, my-account) and Amelia booking live.
  // WordPress (WooCommerce checkout, accounts, Amelia bookings) lives on its own subdomain;
  // the static front end is served from the main domain. With WP_URL set, the dashboard's
  // "WooCommerce address" setting overrides this.
  commerceOrigin: "https://shop.threebyeva.com",
  // "soon"  -> mirrors the live store today ("Launching soon across MENA"):
  //            purchase buttons become a pre-filled WhatsApp order.
  // "live"  -> buttons add straight to the WooCommerce cart.
  storeStatus: "live",
  storeNotice: "Launching soon across MENA",
  tagline: "Let the story unfold.",
  description:
    "Three by Eva is a family-led Jordanian kitchen in Jumeirah, Dubai, founded by Eva Halasa and her daughters Emilie and Lilian. Sourdough, heritage recipes and a table that is always open.",
  instagram: "https://instagram.com/threebyeva",
  // Analytics: the current site runs GA4 (G-DD0W159674) and a Meta Pixel via
  // PixelYourSite (1321015656049803). Left empty so previews do not pollute
  // production data; set both before go-live.
  ga4: "",
  metaPixel: "",
};

export const contact = {
  general: { email: "info@threebyeva.com", phones: ["+971 4 576 2888", "+971 58 685 6755"], whatsapp: "971586856755" },
  catering: { email: "catering@threebyeva.com", phones: ["+971 4 576 2888", "+971 56 365 3335"], whatsapp: "971563653335" },
  press: { email: "press@threebyeva.com", phones: ["+971 58 685 6755", "+971 50 382 8528"], whatsapp: "971503828528" },
};

export const locations = [
  {
    id: "jumeirah",
    name: "Three by Eva, Jumeirah",
    kind: "The villa",
    address: "Villa 53, Al Wasl Road 23B, Jumeirah 2, Dubai, UAE",
    street: "Villa 53, Al Wasl Road 23B, Jumeirah 2",
    locality: "Dubai",
    map: "https://maps.app.goo.gl/3bpSY3BCp16ZZYx16",
    phone: "+971 4 576 2888",
    // CONFIRM: third-party listings disagree on the villa's hours, so none are
    // published. Fill this array to show them (and to add them to schema).
    hours: [],
    // CONFIRM: an OpenTable listing exists for the villa. Confirm it is the
    // live reservation channel before launch.
    reserve: "https://www.opentable.com/r/three-by-eva-dubai",
    image: "villa-dining",
  },
  {
    id: "time-out-market",
    name: "Three by Eva at Time Out Market Dubai",
    kind: "The market",
    address: "Time Out Market Dubai, Souk Al Bahar, Downtown Dubai, UAE",
    street: "Souk Al Bahar, Downtown Dubai",
    locality: "Dubai",
    map: "https://maps.app.goo.gl/mHmAoWJu9ZKtMAns9",
    phone: null,
    hours: [
      ["Monday – Thursday", "12pm – 12am"],
      ["Friday", "12pm – 1am"],
      ["Saturday", "10am – 1am"],
      ["Sunday", "10am – 12am"],
    ],
    hoursNote: "Market hours. Parking in Souk Al Bahar is complimentary for the first four hours.",
    image: "family-garden",
  },
];

export const founders = [
  {
    id: "eva",
    name: "Eva Halasa",
    role: "The Visionary",
    image: "portrait-eva", candid: "candid-eva",
    paragraphs: [
      "Eva Halasa is the heart and soul of Three by Eva. Her roots run deep in Jordanian culture, yet her approach to hospitality is thoroughly modern.",
      "A devoted mother and natural leader, Eva has woven the essence of her family’s culinary legacy into a restaurant that invites all to the table.",
      "For her, food transcends nourishment; it’s about building connections, fostering community, and honoring tradition in the most authentic way.",
    ],
  },
  {
    id: "lilian",
    name: "Lilian Rihani",
    role: "The Creative Force",
    image: "portrait-lilian", candid: "candid-lilian",
    paragraphs: [
      "Lilian is the quiet architect behind the scenes, curating every detail that brings the Three by Eva experience to life.",
      "Her innate sense of style and sharp eye for detail turn the restaurant into more than just a dining space; it’s an expression of warmth, energy, and a finely-tuned chaos that somehow feels like home.",
      "Lilian shapes not just the look, but the feel of every meal, ensuring that each guest experiences the essence of what Three by Eva stands for.",
    ],
  },
  {
    id: "emilie",
    name: "Emilie Rihani",
    role: "The Culinary Innovator",
    image: "portrait-emilie", candid: "candid-emilie",
    paragraphs: [
      "In the kitchen, Emilie carries forward her mother’s foundation, blending time-honored Bedouin recipes with creativity and a bold sense of possibility.",
      "Her love for sourdough—formed from the simplest ingredients—anchors her culinary vision.",
      "Emilie’s dishes are an interplay between heritage and innovation, a reminder that even the most elemental flavors can be transformed into something extraordinary.",
    ],
  },
];

export const story = {
  about: [
    "At its core, Three by Eva is a story of family, heritage, and the quiet but profound reinvention of tradition.",
    "Founded by Eva Halasa and her daughters, Emilie and Lilian, the restaurant draws from their deep Jordanian roots while embracing the spirit of innovation.",
    "Its philosophy is as elemental as the sourdough Emilie crafts - flour, water, salt - a humble foundation that speaks volumes.",
  ],
  philosophy:
    "Flour. Water. Salt. The most elemental ingredients, yet they pulse at the heart of everything we do at Three by Eva. These simple components are more than just the foundation of our food – they embody our entire philosophy. Stripped down, pure, and purposeful, they remind us that from the simplest things, something extraordinary can emerge.",
  long: [
    "Founded by Eva, Lilian, and Emilie, Three by Eva brings together tradition and innovation in a seamless blend. With Eva’s visionary leadership, we honor our Bedouin roots while embracing new culinary horizons. Emilie’s passion for sourdough is the soul of our kitchen, where ancient methods are given new life in every loaf and every dish. Her ability to reimagine classic Bedouin recipes, weaving together time-honored techniques with contemporary touches, defines what we do. Lilian, meanwhile, curates the atmosphere – crafting a space as carefully as the dishes themselves, where every detail enhances the experience and makes you feel instantly at home.",
    "At Three by Eva, food is more than a meal – it’s a story unfolding. Each dish speaks of where we’ve been and where we’re headed, creating a balance between the past and the present. We bring bold flavors, inventive combinations, and a sense of discovery to the table, all while staying true to the simplicity that anchors us.",
    "With every bite, you become part of a larger story – one that’s been shaped by the hands that craft it. It’s an experience that invites you to sit back, savor, and connect.",
  ],
  closing: "So, take your seat and let the story unfold.",
  setting: [
    "Three by Eva is housed in a beautifully restored villa in Jumeirah, where stepping inside feels like entering the personal world of Eva, Lilian, and Emilie. It’s more than a restaurant; it’s an intimate space where culinary passion and cultural heritage collide.",
    "The villa’s understated elegance invites you to relax, while the warmth of the setting mirrors the philosophy behind the food.",
    "Each meal is more than a dish; it’s a story waiting to be shared.",
  ],
  menuIntro: [
    "At Three by Eva, tradition serves as our starting point, not our destination.",
    "Emilie’s sourdough - made from just flour, water, and salt - anchors the menu, but everything else breaks new ground.",
    "Jordanian flavors serve as our compass, guiding us toward unexpected culinary territories.",
    "With local, seasonal ingredients at the forefront, our dishes are meant for sharing, savoring, and redefining comfort food.",
  ],
  catering: [
    "At Three by Eva, our catering arm is as multifaceted as the stories behind our dishes.",
    "Whether it’s an intimate gathering or a large-scale corporate event, we bring the warmth of our home directly to yours. From private dining experiences tailored to reflect the personal touch of family, to polished corporate events that still carry the essence of tradition, our approach remains the same - genuine hospitality and food that tells a story.",
    "We don’t just deliver a meal; we create an atmosphere, a sense of place that transcends the event itself. Every detail, from the flavors to the presentation, is curated with care, ensuring that your guests experience the same depth of connection, warmth, and authenticity that defines our restaurant.",
    "It’s more than catering; it’s an extension of who we are, bringing the heart of Three by Eva to your table, wherever that may be.",
  ],
  timeOutMarket: [
    "We are absolutely thrilled about expanding Three by Eva further and becoming new tenant in Dubai’s most loved culinary spot – Time Out Market.",
    "We want to continue celebrating Jordanian cuisine and show the world its richness, love and underlying sense of unity. Our goal is to leave a legacy that highlights our culinary heritage and inspires others to appreciate and innovate within it and Time Out Market is the place to nurture our ambitions.",
    "Joining Time Out Market is the first step of many in our journey of sharing food and hospitality with wider audiences, so that they can understand and appreciate everything that our region has to offer.",
  ],
};

// Signature dishes of the Jumeirah villa, as published on /restaurant/.
// Villa prices are not published online, so none are shown.
export const signatures = [
  {
    id: "feta-brulee", name: "Feta Brûlée", subtitle: "A Symphony of Old and New", image: "dish-feta-brulee",
    text: "We begin with the rich, authentic flavors of feta, dates and thyme—a tribute to the timeless ingredients that define our heritage. Then, with a contemporary twist, we brulée the top, caramelizing the feta into a delicate, crackling sweetness. The final touch is the walnut and dates sourdough bread, which adds a depth of texture and flavor, pulling everything together.",
  },
  {
    id: "kakeh-cart", name: "Jerusalem Ka’keh Cart", subtitle: "A Nostalgic Journey Through Time", image: "dish-kakeh-cart",
    text: "It takes us back to the streets of our childhood, where we would eagerly wait to buy a fresh ka’keh from the cart for just 50 fils after school. The taste of those days, wrapped in paper and filled with za’atar and oil, is something we’ve recreated here—deconstructed to honor the past while bringing it into the present.",
  },
  {
    id: "charcoal-labaneh", name: "Chili Charcoal Labaneh", subtitle: "A Harmonious Fusion of Opposites", image: "dish-charcoal-labaneh",
    text: "Two ingredients with seemingly contrasting effects come together to create a dish that’s far more than the sum of its parts. The activated charcoal brings a smooth, calming depth, while the chili ignites the senses with its fiery heat.",
  },
  {
    id: "mansaf", name: "Mansaf", subtitle: "The Heart of Our Jordanian Heritage", image: "dish-mansaf",
    text: "As a Jordanian family, Mansaf is more than just a dish—it’s a legacy. Crafted with Jameed that comes directly from Eva’s cousins back in Jordan, each piece is made by hand, following the traditional methods passed down through generations. The tender lamb, the fragrant rice, and the creamy richness of the Jameed combine to create a dish that is, at its heart, a story of home.",
  },
  {
    id: "orange-cake", name: "Eva’s Orange Cake", subtitle: "Grandmother’s love touch", image: "dish-orange-cake",
    text: "A cherished creation that marries the time-honored recipe of our grandmother with Eva’s refined artistry. Each slice is a harmonious blend of moistness and citrus allure.",
  },
  {
    id: "mamoul", name: "Eva’s Homemade Ma’moul", subtitle: "A Timeless Family Treasure", image: "dish-mamoul",
    text: "A cherished heirloom, passed down through generations, originating from our grandmother’s kitchen. Whether filled with sweet, tender dates, earthy walnuts, or vibrant pistachios, every bite tells a story.",
  },
];

// Time Out Market Dubai menu, exactly as published on /time-out-market/ (AED).
export const marketMenu = [
  { id: "appetizers", title: "Appetizers", lede: "Small plates, made for the middle of the table.", image: "tom-feta-brulee", items: [
    ["Feta Brûlée", 58, "Caramelized creamy feta, balancing salty and sweet."],
    ["Fattet Yalanji", 56, "A Levantine dish with layers of crispy pita, tangy yoghurt and stuffed grape leaves."],
    ["Msakhan Rolls", 38, "Saj bread rolled with caramelised onions, sumac and chicken, served crispy."],
    ["Stuffed Kobbeh", 39, "Golden-fried bulgur shells stuffed with spiced minced meat."],
    ["Falafel Platter", 30, "Crispy falafel served with tahini sauce."],
    ["Tahini Cauliflower", 38, "Crispy fried cauliflower drizzled with tahini and pomegranate molasses."],
    ["Selection of Dips", 54, "Traditional dips: hummus, mutabbel and muhammara, served with warm pita, sourdough sticks and ka’ak."],
  ]},
  { id: "grills", title: "Grills", lede: "Over an open flame.", items: [
    ["Tikka", 85, "Grilled lamb pieces marinated in spices, served with fries."],
    ["Tawouk", 65, "Chicken skewers marinated in garlic, lemon and yoghurt, served with fries."],
    ["Kabab", 65, "Minced lamb kababs grilled over an open flame, served with fries."],
    ["Mixed Grill", 72, "A mix of lamb tikka, chicken tawouk and kabab, served with fries."],
    ["Boneless Chicken", 65, "Grilled boneless chicken pieces, served with fries."],
    ["Lamb Chops", 95, "Grilled lamb chops with Middle Eastern spices, served with fries."],
    ["Grilled Fish", 95, "Grilled sea bass with citrus and herbs, served with a light salad."],
  ]},
  { id: "arabic-oven", title: "Arabic Oven", lede: "Flatbreads from the oven, the way mornings smell at home.", image: "tom-manakeesh", items: [
    ["Za’atar Man’ousheh", 25, "Flatbread with za’atar and olive oil."],
    ["Cheese Man’ousheh", 26, "Flatbread topped with melted cheese."],
    ["Cheese x Za’atar Mix", 30, "Flatbread with a blend of za’atar and cheese."],
    ["Meat Sfeeha", 39, "Mini meat pies with ground beef and pine nuts."],
  ]},
  { id: "salads", title: "Salads", lede: "Bright, green and generous.", image: "menu-greens", items: [
    ["Tabbouleh", 32, "A refreshing mix of parsley, tomatoes, bulgur, onions and lemon dressing."],
    ["Fattoush", 36, "A crunchy salad with fresh vegetables, crispy pita chips and sumac dressing."],
    ["Lentil Salad", 54, "Lentils and fresh vegetables with olive oil and lemon dressing."],
  ]},
  { id: "sandwiches", title: "Sandwiches", lede: "Wrapped in saj, or tucked into sourdough.", image: "tom-falafel-bun", items: [
    ["Chicken Shawarma", 53, "Marinated chicken wrapped in saj with garlic sauce, pickles, and fries."],
    ["Lamb Shawarma", 59, "Spiced lamb wrapped in saj with tahini sauce."],
    ["Falafel Bun", 59, "Brioche bun filled with crispy falafel, tahini, hummus, tomato, and sauerkraut."],
    ["Halloumi Sando", 55, "Grilled halloumi, tomatoes, and pesto in sourdough bread."],
  ]},
  { id: "desserts", title: "Desserts", lede: "Something sweet to finish.", image: "tom-knafeh", items: [
    ["Knafeh", 48, "The iconic shredded phyllo dessert with melted cheese and sugar syrup."],
    ["Date Pudding", 38, "Mini date cake cupcakes topped with velvety date sauce."],
  ]},
];

export const masterclass = {
  intro: [
    "The Masterclass Edition offers a deeper dive into the heart of Three by Eva. Led by Eva and Emilie, these intimate, hands-on sessions are an invitation to explore their culinary traditions up close.",
    "Here, heritage and craftsmanship intersect, creating a space for storytelling through food. It’s an exclusive invitation to sit at our table, where the past is honored and the future is crafted - one dish at a time.",
    "This experience is for those seeking not just a meal, but a meaningful connection to food, culture, and the stories that shape them both.",
  ],
  // Booking stays on the existing pages, where Amelia shows live dates and seats.
  classes: [
    {
      id: "maqloubeh", title: "Flip it like Eva", subtitle: "Maqloubeh Masterclass", host: "Eva", image: "maqloubeh-hands", gallery: ["maqloubeh-lift", "maqloubeh-aubergine", "maqloubeh-class-3"],
      book: "/the-masterclass-edition/maqloubeh/",
      lede: "A hands-on cooking experience that goes beyond the recipe. It’s a shared table, a cultural exchange, and a celebration of the soulful beauty of home cooking. Guided by Eva, you’ll dive into the art of making Maqloubeh, the iconic upside-down rice dish layered with flavor, history, and heart.",
      learn: [
        ["The story & significance of Maqloubeh", "Discover the cultural roots and personal meaning behind this iconic upside-down dish."],
        ["Vegetable prep & technique", "Master the art of roasting eggplant, cauliflower, and capsicum for optimal texture and flavor."],
        ["Spice layering & chicken cooking", "Learn to season with aromatic Arabic spices and prepare tender, juicy chicken that elevates every bite."],
        ["Rice perfection & flip execution", "Unlock the secret to fluffy, flavourful rice and confidently perform the dramatic, signature flip."],
        ["Plating & garnishing", "Elevate your final presentation with professional-level garnishing and serving tips."],
      ],
      expect: [
        "A hands-on experience led by Eva, filled with family stories, cooking traditions, and moments of joy.",
        "A guided cooking session where you’ll prep, cook, and flip your very own Maqloubeh.",
        "A take-home recipe card and tips for vegetarian & dietary adaptations.",
      ],
    },
    {
      id: "sourdough-101", title: "Sourdough 101", subtitle: "A Hands-On Masterclass with Emilie", host: "Emilie", image: "sourdough-emilie", gallery: ["sourdough-dough", "sourdough-crumb", "sourdough-bakery-class"],
      book: "/the-masterclass-edition/sourdough-101/",
      lede: "Step into the world of sourdough with Emilie, whose journey with naturally fermented bread began as a love story—one of patience, intuition, and deep respect for tradition. Emilie will guide you through the fundamentals of sourdough baking, giving you the skills, confidence, and inspiration to bake your own artisan loaves at home.",
      learn: [
        ["The magic of sourdough", "Why sourdough is more than just bread; it’s a living tradition, a craft, and a journey of flavor."],
        ["Building & caring for your starter", "Create a strong, active starter—the heart of every sourdough loaf."],
        ["Mixing, fermentation & dough development", "Master hydration, gluten development, and fermentation timing to achieve a perfect crumb."],
        ["Shaping & scoring", "Emilie’s expert tips for handling dough, shaping loaves, and scoring beautiful patterns."],
        ["Baking & troubleshooting", "A crispy crust, an airy interior, deep, complex flavor—and how to fix common challenges."],
      ],
      expect: [
        "A hands-on experience led by Emilie, filled with expert guidance, storytelling, and personal tips.",
        "A tasting session exploring the flavors and textures of different sourdough styles.",
        "A take-home sourdough starter nurtured by Emilie herself, along with a recipe guide.",
      ],
    },
    {
      id: "vine-leaves", title: "Roll it like Eva", subtitle: "Vine Leaves & Koosa", host: "Eva", image: "vine-leaves-flip", gallery: ["vine-leaves-eva", "vine-leaves-pot", "vine-leaves-smile"],
      book: "/the-masterclass-edition/vine-leaves/",
      lede: "Eva’s love for stuffed vine leaves and koosa began in her mother’s kitchen, sitting at the table rolling leaf after leaf, listening to stories, and learning that good food takes time, patience, and a whole lot of care. In this masterclass she teaches how to craft beautifully rolled vine leaves and perfectly stuffed koosa, the way they’ve been made for generations.",
      learn: [
        ["The culture & story behind the dish", "The history, heritage, and family traditions that make stuffed vine leaves and koosa a celebrated classic."],
        ["Mastering the filling", "Prepare the perfectly-seasoned rice mixture, balancing spices, texture, and fragrance."],
        ["Rolling & stuffing techniques", "Eva’s tried-and-true methods for rolling tight, even vine leaves and stuffing koosa."],
        ["Cooking & layering methods", "The proper pot-laying technique and simmering process for tender, flavor-packed results."],
        ["Serving & finishing touches", "Garnishing, plating, and serving with lemon, yogurt, or traditional sauces."],
      ],
      expect: [
        "An intimate cooking experience guided by Eva, filled with family stories and traditional techniques.",
        "A guided rolling & stuffing session where you’ll practice and perfect your skills.",
        "A beautiful feast to enjoy together, featuring the dishes you’ve created.",
      ],
    },
  ],
  // Past editions, shown as a gallery. alt describes the photograph.
  past: [
    { title: "The Art of Knafeh", image: "knafeh-hero", alt: "Kataifi, cheese and syrup, layered in cast iron" },
    { title: "Pavlova & Jam", image: "eva-pavlova", alt: "Eva and a pavlova crowned with summer fruit" },
    { title: "Homemade Ma’moul", image: "mamoul-class-hero", alt: "Nuts, dates, spices and the wooden moulds" },
    { title: "Around the island", image: "trio-laughing-kitchen", alt: "Eva, Lilian and Emilie mid-class" },
  ],
  kids: {
    intro: "The Kids Classes open the door to a playful and inspiring world of movement, creativity, and discovery. Guided by our experienced coaches, each session is designed to spark curiosity and build confidence in a fun, supportive environment.",
    book: "/the-masterclass-edition/#book-your-kids-class",
    classes: [
      { title: "Make Your Own Pasta Sauce", ages: "Ages 8–16", text: "Kids learn how to make their very own pasta sauce from scratch—mixing simple ingredients, learning basic cooking steps, and creating a delicious sauce they can enjoy with pasta." },
      { title: "Cupcake & Cookie Decorating", ages: "Ages 4–9", text: "Simple techniques, colorful icing and frostings, and playful toppings to create sweet treats they can proudly take home." },
      { title: "How to Make Pizza", ages: "Ages 6–16", text: "Kids shape the dough, add sauce and cheese, and choose their favorite toppings to create a pizza they can enjoy." },
    ],
  },
};

// Press & moments, from /press/.
export const journal = [
  { kind: "Award", title: "Best Chef Awards 2024", outlet: "The National", image: "press-best-chef", url: "https://www.thenationalnews.com/lifestyle/food/2024/11/06/best-chef-awards-2024-himanshu-saini-orfali-bros/",
    text: "Honouring 550 chefs from 61 countries, the Best Chef Awards 2024 ceremony was the largest to date – and held for the first time in Dubai, at Atlantis the Palm." },
  { kind: "Film", title: "CNN x Three by Eva", outlet: "CNN Arabic", image: "press-cnn", url: "https://arabic.cnn.com/travel/video/2024/11/20/v165567-three-by-eva-restaurant-dubai",
    text: "A two-generation relationship. A mother and her two daughters serve Jordanian food with a modern twist at this restaurant in the heart of Dubai." },
  { kind: "Recognition", title: "50 Best Discovery", outlet: "The World’s 50 Best", image: "family-studio", url: "https://www.theworlds50best.com/discovery/Establishments/United-Arab-Emirates/Dubai/Three-by-Eva.html",
    text: "Three really is the magic number at Three by Eva—rooted in a philosophy committed to simplicity and tradition, such as the three ingredients that make up the rustic sourdough bread that Emilie bakes in the kitchen." },
  { kind: "Podcast", title: "Sourdough is the blessing base of our business", outlet: "Nourish by Spinneys", image: "press-spinneys", url: "https://podcasts.apple.com/us/podcast/sourdough-is-the-blessing-base-of-our-business/id1649917702?i=1000672209800", alt: "https://open.spotify.com/episode/7vZaL7fyuFRWIV5pRoqQoO",
    text: "Flour, water and salt: three humble yet key ingredients, and the mother-daughters trio who built a kitchen around them." },
  { kind: "New chapter", title: "Three by Eva joins Time Out Market Dubai", outlet: "Time Out Dubai", image: "family-market", url: "https://www.timeoutdubai.com/time-out-market-dubai/three-by-eva",
    text: "Hugely popular Jumeirah restaurant Three by Eva is joining the roster at Time Out Market Dubai—Middle Eastern cuisine with a focus on Jordanian flavours." },
  { kind: "Masterclass", title: "Three by Eva launches masterclasses", outlet: "Caterer Middle East", image: "press-masterclass", url: "https://www.caterermiddleeast.com/outlets/three-by-eva-launch-cooking-school",
    text: "The Masterclass Edition promises an immersive experience blending technique, storytelling, and the rich heritage Three by Eva has brought to Dubai’s F&B space." },
  { kind: "Interview", title: "The power trio, ‘thrilled’ to join Time Out Market", outlet: "Caterer Middle East", image: "family-kitchen", url: "https://www.caterermiddleeast.com/outlets/power-trio-behind-three-by-eva-thrilled-to-join-time-out-market-dubai",
    text: "Flour, water and salt: three humble yet key ingredients a mother-daughters trio bring to the Souk Al Bahar venue." },
];

export const keanus = {
  text: [
    "Meet Three’s latest family addition.",
    "Imagine yourself in the clandestine company of Keanu, absorbing the atmosphere of a hushed street, where whispers of laughter blend with the irresistible aroma of freshly baked sourdough crust.",
    "Experience the allure of clandestine wood-fired goodness and the warmth of a community bonded by a delicious secret at Keanu's, where every pizza conceals a story, and every story begins with an unspoken family bond.",
    "Pull up your car to Keanu’s Wood-fire Pizza.",
  ],
  book: "https://buy.stripe.com/cNi8wOa4YgJ98nT8qcbEA00",
};

// Store categories. URLs are kept exactly as they are today.
export const categories = [
  { slug: "evas-bakery", title: "Sourdough & Bakery", short: "Bakery", wp: "EVA’S BAKERY", image: "bread-butter-wide",
    lede: "Naturally leavened, with no yeast or preservatives. Flour, water, salt—and time." },
  { slug: "evas-cake-shop", title: "Signature Cakes", short: "Cakes", wp: "EVA’S CAKE SHOP", image: "dish-orange-cake",
    lede: "Our grandmother’s recipes, finished with Eva’s touch." },
  { slug: "homemade-mamoul", title: "Ma’moul & Sweets", short: "Ma’moul", wp: "HOMEMADE MA’MOUL", image: "mamoul-gift-box",
    lede: "Hand-pressed, hand-filled—dates, pistachios and walnuts, the way it has always been done." },
  { slug: "pantry", title: "The Jordanian Pantry", short: "Pantry", wp: "PANTRY", image: "mamoul-ingredients",
    lede: "Olive oil, za’atar, magdous and preserves from our Jordanian kitchen." },
  { slug: "dry-pantry", title: "Dry Pantry", short: "Dry pantry", wp: "DRY PANTRY", image: "macro-cinnamon",
    lede: "Granola, dried citrus and date truffles for slow mornings." },
  { slug: "gift-hamper", title: "Gift Hampers", short: "Hampers", wp: "GIFT HAMPER", image: "gift-hamper",
    lede: "Build a basket from our kitchen’s treasures." },
];

// Products that only exist as components of the hamper bundle.
export const hiddenProducts = [6654, 6656];

// Shareable boxes (real catalogue items) featured in "Gather around the table".
export const gatheringProducts = [5913, 5855, 5853, 5851, 5847, 6648];

// Opening-screen slides. Each has a wide photo, a phone photo and focal points.
export const hero = [
  { image: "villa-golden", mobile: "villa-golden", focus: "50% 58%", focusM: "12% 60%", alt: "The golden dining room of the Three by Eva villa, with the neon three sign on the wall", caption: "The villa", detail: "Jumeirah, Dubai" },
  { image: "mamoul-ingredients", mobile: "macro-nuts", focus: "50% 62%", focusM: "50% 50%", alt: "A table laid with nuts, dates, spices and wooden ma’moul moulds", caption: "Ma’moul", detail: "the masterclass table" },
  { image: "family-kitchen", mobile: "bread-still-life", focus: "50% 45%", focusM: "50% 55%", alt: "Eva with her daughters Emilie and Lilian at the stone kitchen island", caption: "The three", detail: "in the kitchen" },
  { image: "knafeh-hero", mobile: "macro-kataifi", focus: "50% 50%", focusM: "50% 50%", alt: "Knafeh in a cast-iron pan beside a bowl of pistachios", caption: "Knafeh", detail: "from the masterclass" },
];
