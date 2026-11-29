// Single source of truth for the site's business facts.
//
// Every fact here was checked against coro.ae (Nov 2026) through search
// results, because the build environment could not open coro.ae or
// petzaniauae.com directly. Anything marked `verify: true` must be confirmed
// by the Coro team before launch. Do not add addresses, hours, prices,
// names or quotes that have not been confirmed.

export const SITE = {
  name: 'Coro',
  url: 'https://coro.ae',
  tagline: 'Where our worlds meet.',
  description:
    'Coro is daycare, boarding, grooming, training, veterinary care, mobile grooming and Pet Taxi across Dubai and Abu Dhabi. Formerly Petzania, My Second Home, Barkoo & Co., The Groomer and Yalla Grooming.',
  // Brands that are now Coro. Shown in the footer and on Our Story.
  formerly: [
    { name: 'Petzania', now: 'Coro Campus – Training Center and Coro Studio – Business Bay' },
    { name: 'My Second Home', now: 'Coro Campus – Flagship' },
    { name: 'Barkoo & Co.', now: 'Coro Studio – Arjan' },
    { name: 'The Groomer', now: 'Coro Studio – Meena' },
    { name: 'Yalla Grooming', now: 'Coro Mobile Grooming' },
    { name: 'Canadian Vet Clinic', now: 'part of Coro' },
  ],
  vet24: '+971 4 328 3777',
};

// Launch configuration. Fill these in before going live; the UI adapts
// when a value is empty (for example the WhatsApp button is hidden).
export const CONFIG = {
  whatsapp: '', // General enquiries WhatsApp in international format, digits only, e.g. 9715XXXXXXXX
  formEndpoint: '', // POST endpoint for the enquiry form (CRM webhook, Formspree, etc.)
  gtmId: '', // Existing Google Tag Manager container, e.g. GTM-XXXXXXX
};

export const SERVICES = [
  {
    slug: 'daycare',
    name: 'Daycare',
    kicker: 'Days with friends',
    headline: 'A full day, and a tired, happy dog at pick-up.',
    lede:
      'Daycare is time to play, sniff, socialise and rest while you are at work. Every daycare guest starts with an assessment, so the team gets to know them before their first day.',
    included: [
      'A free assessment and daycare trial before you book',
      'Training built into play: scent games, tricks and obedience',
      'Play in matched groups',
      'Daycare for every size at Coro Campus – Training Center (DIP 2)',
      'Daycare for mini and small dogs at Coro Studio – Business Bay',
    ],
    booking: 'assessment',
    tone: 'sand',
    shot: 'Two dogs mid-play on a shaded lawn, caregiver kneeling nearby',
  },
  {
    slug: 'boarding',
    name: 'Boarding',
    kicker: 'Nights away',
    headline: 'When you travel, they stay somewhere that knows them.',
    lede:
      'Boarding at Coro Campus – Flagship means a private room and access to indoor and outdoor parks and pools. Boarding also runs at the Training Center. As with daycare, the first step is an assessment.',
    included: [
      'Private-room boarding at Coro Campus – Flagship',
      'Indoor and outdoor parks and pools at the Flagship',
      'Boarding at Coro Campus – Training Center (DIP 2), with camera access so you can check in while you’re away',
      'Board and train: training on every night of the stay',
      'An assessment before the first stay',
    ],
    booking: 'assessment',
    tone: 'dusk',
    shot: 'A dog asleep on a linen bed in a quiet private room, late light',
  },
  {
    slug: 'indoor-park',
    name: 'Indoor Park',
    kicker: 'Play, in any weather',
    headline: 'Room to run when it is too hot to be outside.',
    lede:
      'Summer in the UAE limits outdoor play for much of the year. The indoor park at Coro Campus – Flagship gives dogs space to run and play with others under a roof.',
    included: ['Indoor park at Coro Campus – Flagship (DIP 2)'],
    booking: 'assessment',
    tone: 'stone',
    shot: 'Wide architectural view of the indoor park, dogs running across it',
    verify: true,
  },
  {
    slug: 'grooming',
    name: 'Grooming',
    kicker: 'For dogs and cats',
    headline: 'Calm hands, warm water and no rush.',
    lede:
      'Grooming at Coro is for dogs and cats, in a studio near you. Choose a quick Bath & Tidy, a Basic groom or a Full Groom, and book the slot directly.',
    included: [
      'Full grooming: shower, blow dry, brushing and tidying, ear and eye cleaning, teeth brushing, nail clipping, perfume and a haircut',
      'Basic grooming: shower or haircut, blow dry, brushing, ear and eye cleaning, nail clipping and perfume',
      'Bath & Tidy',
      'For dogs and cats, no assessment needed',
      'Booked directly, no membership needed',
    ],
    booking: 'direct',
    tone: 'clay',
    shot: 'Close-up of a groomer drying a small dog, towel in hand, soft daylight',
  },
  {
    slug: 'training',
    name: 'Training & Behaviour',
    kicker: 'Learning together',
    headline: 'Good habits, learned at their pace.',
    lede:
      'Training starts with an assessment and then follows the format that suits your dog and your week. Puppies begin at Puppy School, which is based at the WOOF campus in Al Quoz.',
    included: [
      'Puppy School at Coro Campus – WOOF (Al Quoz)',
      'Board and train: training on every night of a stay',
      'Daycare and train: 16 or 32 day programmes',
      'At-home sessions with you and your dog',
      'An assessment before training starts',
    ],
    booking: 'assessment',
    tone: 'moss',
    shot: 'Trainer and a young dog practising a sit, eye contact, outdoor training field',
  },
  {
    slug: 'veterinary',
    name: 'Veterinary Care',
    kicker: 'Canadian Vet Clinic',
    headline: 'Medical care from a clinic that has joined the family.',
    lede:
      'Canadian Vet Clinic is now part of Coro, with clinics in Al Wasl in Dubai and in Khalidiyah and Meena in Abu Dhabi. Book online through the clinic, on WhatsApp or by phone. For urgent cases, the 24/7 line covers the whole UAE.',
    included: [
      'Clinics in Al Wasl (Dubai), Khalidiyah and Meena (Abu Dhabi)',
      '24/7 UAE-wide line: +971 4 328 3777',
      'Book online, on WhatsApp or by phone',
      'No Coro membership needed',
    ],
    booking: 'direct',
    tone: 'stone',
    shot: 'Vet examining a relaxed cat on a wooden table, owner beside them',
  },
  {
    slug: 'mobile-grooming',
    name: 'Mobile Grooming',
    kicker: 'Formerly Yalla Grooming',
    headline: 'The grooming studio comes to your door.',
    lede:
      'Mobile Grooming brings a groom to your home, for pets who are happier without the journey, and for weeks without a spare hour. It was Yalla Grooming and is now part of Coro.',
    included: ['Grooming at your home', 'Booked directly'],
    booking: 'direct',
    tone: 'sand',
    shot: 'The grooming van parked on a residential street, groomer greeting a dog at the door',
  },
  {
    slug: 'pet-taxi',
    name: 'Pet Taxi',
    kicker: 'Getting there',
    headline: 'A ride to daycare, the groomer or the vet.',
    lede:
      'Pet Taxi takes your pet to and from Coro when your day does not leave room for the drive. Book it directly with the team.',
    included: ['Pet transport, booked directly'],
    booking: 'direct',
    tone: 'dusk',
    shot: 'A dog looking out of a car window, harness on, calm',
  },
];

// type: campus | studio | clinic | mobile
// pets: which animals or sizes the destination is set up for (only where stated)
export const DESTINATIONS = [
  {
    slug: 'campus-flagship',
    name: 'Coro Campus – Flagship',
    type: 'campus',
    city: 'Dubai',
    area: 'Dubai Investments Park 2',
    formerly: 'My Second Home',
    summary: 'The largest Coro campus, with indoor and outdoor parks, pools and private-room boarding.',
    services: ['boarding', 'indoor-park'],
    pets: ['dogs'],
    tone: 'moss',
    shot: 'Aerial or wide exterior of the Flagship campus at golden hour',
  },
  {
    slug: 'campus-little-gems',
    name: 'Coro Campus – Little Gems',
    type: 'campus',
    city: 'Dubai',
    area: 'Dubai Investments Park',
    summary: 'A campus for mini and small dogs.',
    services: [],
    pets: ['small'],
    tone: 'clay',
    shot: 'Two small dogs on a low sofa in a bright, scaled-down room',
    verify: true,
  },
  {
    slug: 'campus-training-center',
    name: 'Coro Campus – Training Center',
    type: 'campus',
    city: 'Dubai',
    area: 'Dubai Investments Park 2',
    address: 'W3-I1, DIRC Complex, Dubai Investments Park 2',
    phone: '+971 58 828 3227',
    whatsapp: '971588283227',
    formerly: 'Petzania',
    summary: 'Dogs of every size. Training-first daycare, boarding with camera access, board and train, grooming and a pool.',
    services: ['daycare', 'boarding', 'training', 'grooming'],
    pets: ['dogs', 'small', 'cats'],
    tone: 'sand',
    shot: 'Training session in progress, trainer and dog crossing the yard',
  },
  {
    slug: 'campus-woof',
    name: 'Coro Campus – WOOF',
    type: 'campus',
    city: 'Dubai',
    area: 'Al Quoz',
    summary: 'Home to Puppy School.',
    services: ['training'],
    pets: ['dogs'],
    tone: 'stone',
    shot: 'A row of puppies watching their trainer, Puppy School class',
  },
  {
    slug: 'studio-business-bay',
    name: 'Coro Studio – Business Bay',
    type: 'studio',
    city: 'Dubai',
    area: 'Business Bay',
    address: 'DAMAC Executive Bay, Business Bay, Dubai',
    phone: '+971 58 828 3227',
    whatsapp: '971588283227',
    formerly: 'Petzania',
    summary: 'A city studio for mini and small dogs, with small-dog daycare, a treadmill, and grooming for dogs and cats.',
    services: ['daycare', 'grooming'],
    pets: ['small', 'cats'],
    tone: 'dusk',
    shot: 'Studio interior with city view, small dog on a treadmill, caregiver beside',
  },
  {
    slug: 'studio-arjan',
    name: 'Coro Studio – Arjan',
    type: 'studio',
    city: 'Dubai',
    area: 'Arjan',
    formerly: 'Barkoo & Co.',
    summary: 'A neighbourhood grooming studio for dogs and cats.',
    services: ['grooming'],
    pets: ['dogs', 'cats'],
    tone: 'clay',
    shot: 'A cat being brushed on the grooming table, neighbourhood studio',
  },
  {
    slug: 'studio-meena',
    name: 'Coro Studio – Meena',
    type: 'studio',
    city: 'Abu Dhabi',
    area: 'Meena',
    formerly: 'The Groomer',
    summary: 'A grooming studio in Meena.',
    services: ['grooming'],
    pets: ['dogs'],
    tone: 'sand',
    shot: 'Freshly groomed dog leaving the studio with their owner',
    verify: true,
  },
  {
    slug: 'vet-al-wasl',
    name: 'Canadian Vet Clinic – Al Wasl',
    type: 'clinic',
    city: 'Dubai',
    area: 'Al Wasl',
    summary: 'Veterinary clinic in Al Wasl, open every day.',
    hours: 'Daily, 9am – 9pm',
    phone: '+971 4 328 3777',
    services: ['veterinary'],
    pets: ['dogs', 'cats', 'small'],
    tone: 'stone',
    shot: 'Clinic reception, warm wood and plants, a dog waiting calmly',
  },
  {
    slug: 'vet-khalidiyah',
    name: 'Canadian Vet Clinic – Khalidiyah',
    type: 'clinic',
    city: 'Abu Dhabi',
    area: 'Al Khalidiyah',
    address: 'Al Khaleej Al Arabi Street, Al Khalidiyah, Abu Dhabi',
    summary: 'Veterinary clinic in Al Khalidiyah, open every day.',
    hours: 'Daily, 8:30am – 10pm',
    phone: '+971 2 666 6886',
    whatsapp: '971506543884',
    services: ['veterinary'],
    pets: ['dogs', 'cats', 'small'],
    tone: 'moss',
    shot: 'Vet listening to a dog’s heartbeat, owner’s hand on the dog’s back',
  },
  {
    slug: 'vet-meena',
    name: 'Canadian Vet Clinic – Meena',
    type: 'clinic',
    city: 'Abu Dhabi',
    area: 'Meena',
    summary: 'Veterinary clinic in Meena, open every day.',
    hours: 'Daily, 8am – 10pm',
    services: ['veterinary'],
    pets: ['dogs', 'cats', 'small'],
    tone: 'dusk',
    shot: 'Exterior of the Meena clinic at dusk, lit windows',
  },
  {
    slug: 'mobile-grooming',
    name: 'Coro Mobile Grooming',
    type: 'mobile',
    city: 'On the road',
    area: 'At your home',
    formerly: 'Yalla Grooming',
    summary: 'Grooming at your home.',
    services: ['mobile-grooming'],
    pets: ['dogs', 'cats'],
    tone: 'sand',
    shot: 'Inside the grooming van, a small dog on the table',
    verify: true,
  },
  {
    slug: 'pet-taxi',
    name: 'Coro Pet Taxi',
    type: 'mobile',
    city: 'On the road',
    area: 'Door to door',
    summary: 'Transport to and from Coro for daycare, grooming and vet visits.',
    services: ['pet-taxi'],
    pets: ['dogs', 'cats', 'small'],
    tone: 'clay',
    shot: 'Caregiver lifting a dog into the Pet Taxi, harness and crate visible',
  },
];

export const TYPE_LABELS = {
  campus: 'Coro Campuses',
  studio: 'Coro Studios',
  clinic: 'Veterinary Clinics',
  mobile: 'Mobile Grooming & Pet Taxi',
};

export const PET_LABELS = { dogs: 'Dogs of all sizes', small: 'Mini & small dogs', cats: 'Cats' };

// Team members appear only once real names, roles and portraits are supplied.
// Shape: { name, role, years, focus, approach, photo }
export const TEAM = [
  { name: 'Sean', role: 'Chief Animal Officer', photo: 'team-sean', focus: 'Shapes our approach to animal welfare, drawing on experience across wildlife care and everyday life with dogs.' },
  { name: 'Hrag', role: 'Head of Dog Training & Behaviour', photo: 'team-hrag', focus: 'Helps dogs and their people understand one another, starting with the animal in front of him.' },
  { name: 'Ismail', role: 'Campus Manager', years: '15 years with animals', photo: 'team-ismail', focus: 'Has worked with animals for 15 years, managing the spaces where they play, rest and stay.' },
  { name: 'Jean Marie', role: 'Campus Manager', photo: 'team-jean-marie', focus: 'Keeps each Campus day running smoothly, from schedules and rooms to the teams who make them work.' },
  { name: 'Yahia', role: 'Studio Manager', photo: 'team-yahia', focus: 'Runs the Studio day to day, from bookings and the day’s schedule to the groomers who make every visit work.' },
  { name: 'Faffa', role: 'Pet Parent Manager', photo: 'team-faffa', focus: 'Looks after the people behind every animal, from registration to every question that follows.' },
  { name: 'Jessie', role: 'Community Manager', photo: 'team-jessie', focus: 'Brings animals and their people together through community days and shared experiences.' },
];

// Real photography from petzaniauae.com, by image slot. Slots not listed
// here fall back to /assets/photos/<slot>.jpg, then to the toned brief.
const P = {
  hall: ['tc-hall', 'The Training Center hall with its pool and play areas'],
  pool: ['tc-pool', 'The pool at Coro Campus – Training Center'],
  park: ['coro-indoor-park', 'Dogs playing in a Coro indoor park'],
  play: ['bb-play', 'Small dogs at play at Coro Studio – Business Bay'],
  beds: ['bb-beds', 'Small dogs resting on their beds at Coro Studio – Business Bay', 'center 75%'],
  party: ['birthday', 'The team celebrating a birthday with the dogs', 'center 62%'],
  dobes: ['dobermans-sit', 'Two trainers with two Dobermans sitting calmly at Coro Campus – Training Center', 'center 78%'],
  lab: ['trainer-lab', 'A trainer with a Labrador and a Boston terrier', 'center 82%'],
  run: ['rates-daycare', 'Three small dogs running across the grass in daycare', '68% 40%'],
  cosy: ['svc-boarding', 'A spaniel and a cat curled up together in a round bed'],
  golden: ['svc-daycare', 'A golden retriever running after a ball'],
  groom: ['svc-grooming', 'A poodle and a Persian cat being brushed'],
  agility: ['svc-training', 'A beagle jumping a small training hurdle'],
};
const map = {
  'hero-poster': 'run',
  'space-01': 'park', 'space-02': 'play', 'space-03': 'beds',
  'service-daycare': 'play', 'service-boarding': 'cosy', 'service-indoor-park': 'park', 'service-grooming': 'groom',
  'service-training': 'dobes', 'service-veterinary': 'golden', 'service-mobile-grooming': 'groom', 'service-pet-taxi': 'lab',
  'service-daycare-hero': 'run', 'service-boarding-hero': 'beds', 'service-indoor-park-hero': 'park', 'service-grooming-hero': 'groom',
  'service-training-hero': 'agility', 'service-veterinary-hero': 'golden', 'service-mobile-grooming-hero': 'groom', 'service-pet-taxi-hero': 'lab',
  'dest-hero': 'hall',
  'dest-campus-flagship': 'park', 'dest-campus-little-gems': 'beds', 'dest-campus-training-center': 'hall', 'dest-campus-woof': 'agility',
  'dest-studio-business-bay': 'play', 'dest-studio-arjan': 'groom', 'dest-studio-meena': 'groom', 'dest-vet-al-wasl': 'golden',
  'dest-vet-khalidiyah': 'cosy', 'dest-vet-meena': 'golden', 'dest-mobile-grooming': 'groom', 'dest-pet-taxi': 'lab',
  'dest-campus-training-center-1': 'pool', 'dest-campus-training-center-2': 'dobes',
  'dest-studio-business-bay-1': 'beds', 'dest-studio-business-bay-2': 'party',
  'day-morning': 'hall', 'day-play': 'run', 'day-discovery': 'agility', 'day-rest': 'beds', 'day-home': 'golden',
  'community-meetup': 'party', 'community-celebration': 'park', 'community-park': 'pool', 'community-portrait': 'lab',
  vision: 'hall',
  'services-hero': 'play', 'destinations-hero': 'hall', 'experiences-hero': 'run', 'story-hero': 'party',
  'story-needs': 'party', 'story-vision': 'pool',
};
export const PHOTOS = Object.fromEntries(Object.entries(map).map(([slot, k]) => [slot, { file: P[k][0], alt: P[k][1], pos: P[k][2] }]));
// destination heroes reuse the card photo
for (const k of Object.keys(PHOTOS)) if (k.startsWith('dest-') && !/-\d$/.test(k) && k !== 'dest-hero') PHOTOS[k + '-hero'] = PHOTOS[k];


// Real, attributed testimonials only. Shape: { quote, name, pet, service }
export const TESTIMONIALS = [];
