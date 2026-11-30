// ─────────────────────────────────────────────────────────────────────────────
// Memories Flowers: site content & catalogue
//
// IMPORTANT: memoriesflowers.ae could not be reached from the build
// environment, so NOTHING here was copied from the live site. Every value marked
// `TODO` or `sample: true` is a stand-in that must be replaced with verified
// business information before launch. While `previewMode` is true, the site shows
// a small notice saying the catalogue is a sample.
// ─────────────────────────────────────────────────────────────────────────────

export const brand = {
  name: 'Memories Flowers',
  line: 'Flowers fade. Feelings stay.',
  city: 'Dubai',
  previewMode: true,
  currency: 'AED',
  // TODO: replace with verified contact details. An empty string hides or
  // softens the matching UI rather than showing a made-up number.
  whatsapp: '',        // digits only, international format, e.g. 9715XXXXXXXX
  phone: '',           // display format, e.g. +971 5X XXX XXXX
  email: '',           // e.g. hello@memoriesflowers.ae
  address: '',         // studio / shop address
  hours: '',           // e.g. Daily, 9am – 10pm
  instagram: '',       // handle without @
  siteUrl: 'https://memoriesflowers.ae',
};

export const collections = [
  { slug: 'signature', name: 'The Signature Collection', kicker: 'House favourites',
    title: 'The Signature Collection', line: 'The arrangements that taught us who we are.',
    palette: 'burgundy' },
  { slug: 'birthday', name: 'Birthday Flowers', kicker: 'For the day they arrived',
    title: 'The Art of Celebration', line: 'For the days that deserve more than an ordinary gift.',
    palette: 'blush' },
  { slug: 'anniversary', name: 'Anniversary Flowers', kicker: 'Another year, still you',
    title: 'Years, Kept Softly', line: 'For a love that keeps choosing itself.',
    palette: 'rose' },
  { slug: 'romantic', name: 'Romantic Gestures', kicker: 'Said without words',
    title: 'Romantic Gestures', line: 'When a sentence would only get in the way.',
    palette: 'red' },
  { slug: 'congratulations', name: 'Congratulations', kicker: 'You did it',
    title: 'Well Done, Beautifully', line: 'New jobs, new homes, new beginnings.',
    palette: 'sunlit' },
  { slug: 'just-because', name: 'Just Because', kicker: 'No reason needed',
    title: 'Just Because', line: 'The best flowers arrive on an ordinary Tuesday.',
    palette: 'garden' },
  { slug: 'premium', name: 'Premium Bouquets', kicker: 'Grand gestures',
    title: 'Premium Bouquets', line: 'Generous, sculptural, unforgettable.',
    palette: 'ivory' },
  { slug: 'preserved', name: 'Preserved Flowers', kicker: 'Made to last',
    title: 'Preserved Flowers', line: 'For feelings that refuse to fade.',
    palette: 'dusk', note: 'TODO: keep only if Memories Flowers offers preserved flowers.' },
  { slug: 'seasonal', name: 'Seasonal Flowers', kicker: 'What is blooming now',
    title: 'Seasonal Flowers', line: 'Composed around what the season offers best.',
    palette: 'garden' },
];

// SAMPLE CATALOGUE: replace with the real products, prices and photography.
// `photos` may list real image paths; when empty, the build uses an
// illustrated plate in the product's palette instead.
const P = (o) => ({ sample: true, photos: [], ...o });
export const products = [
  P({ slug: 'the-first-letter', name: 'The First Letter', palette: 'burgundy', collections: ['signature', 'romantic', 'anniversary'],
      price: 395, sizes: [['Classic', 395], ['Grand', 545], ['Opulent', 745]],
      short: 'Deep garden roses and ranunculus, loosely gathered as if picked on the way over.',
      notes: ['Garden roses', 'Ranunculus', 'Eucalyptus', 'Hand-tied, wrapped in ivory paper'] }),
  P({ slug: 'morning-light', name: 'Morning Light', palette: 'blush', collections: ['signature', 'birthday', 'just-because'],
      price: 285, sizes: [['Classic', 285], ['Grand', 395]],
      short: 'Soft blush peonies and spray roses, as gentle as a window opened at dawn.',
      notes: ['Peonies (seasonal)', 'Spray roses', 'Wax flower', 'Silk ribbon'] }),
  P({ slug: 'quiet-garden', name: 'Quiet Garden', palette: 'garden', collections: ['just-because', 'seasonal'],
      price: 245, sizes: [['Classic', 245], ['Grand', 345]],
      short: 'White blooms and generous greenery, a small garden for someone’s table.',
      notes: ['White lisianthus', 'Spray roses', 'Ruscus', 'Eucalyptus'] }),
  P({ slug: 'velvet-hour', name: 'Velvet Hour', palette: 'red', collections: ['romantic', 'premium'],
      price: 650, sizes: [['Fifty stems', 650], ['One hundred stems', 1150]],
      short: 'Deep red roses, dense and velvety: a statement that needs no card.',
      notes: ['Red roses', 'Hand-tied dome', 'Burgundy wrap'] }),
  P({ slug: 'golden-applause', name: 'Golden Applause', palette: 'sunlit', collections: ['congratulations', 'birthday'],
      price: 320, sizes: [['Classic', 320], ['Grand', 460]],
      short: 'Warm apricot and butter tones for the people who just did something brave.',
      notes: ['Apricot roses', 'Craspedia', 'Chamomile', 'Kraft wrap'] }),
  P({ slug: 'the-long-table', name: 'The Long Table', palette: 'ivory', collections: ['premium', 'signature', 'congratulations'],
      price: 890, sizes: [['Grand', 890], ['Opulent', 1290]],
      short: 'A sculptural, airy composition in ivory and green, made for a room that hosts.',
      notes: ['Hydrangea', 'Phalaenopsis', 'Garden roses', 'Ceramic vessel included'] }),
  P({ slug: 'second-chances', name: 'Second Chances', palette: 'rose', collections: ['just-because', 'romantic'],
      price: 265, sizes: [['Classic', 265], ['Grand', 375]],
      short: 'Muted rose and lilac, for the conversations that start with “I’m sorry”.',
      notes: ['Dusty pink roses', 'Lisianthus', 'Statice', 'Soft linen ribbon'] }),
  P({ slug: 'every-year-since', name: 'Every Year Since', palette: 'rose', collections: ['anniversary', 'premium'],
      price: 520, sizes: [['Classic', 520], ['Grand', 720]],
      short: 'Layered roses in rose and burgundy, generous, romantic and a little old-fashioned.',
      notes: ['Garden roses', 'Spray roses', 'Astilbe', 'Hat-box presentation'] }),
  P({ slug: 'keepsake', name: 'Keepsake', palette: 'dusk', collections: ['preserved', 'anniversary'],
      price: 450, sizes: [['Petite', 450], ['Grand', 690]],
      short: 'Preserved roses that keep their colour for months, not days.',
      notes: ['Preserved roses', 'Dried accents', 'Keepsake box'] }),
  P({ slug: 'little-hello', name: 'Little Hello', palette: 'blush', collections: ['just-because', 'birthday'],
      price: 175, sizes: [['Petite', 175], ['Classic', 245]],
      short: 'A small, happy bunch: the floral equivalent of “thinking of you”.',
      notes: ['Spray roses', 'Carnations', 'Waxflower'] }),
  P({ slug: 'season-of-white', name: 'Season of White', palette: 'ivory', collections: ['seasonal', 'signature'],
      price: 360, sizes: [['Classic', 360], ['Grand', 510]],
      short: 'Tonal whites and creams, composed around the freshest stems of the week.',
      notes: ['Seasonal white blooms', 'Florist’s choice of greenery'] }),
  P({ slug: 'new-chapter', name: 'New Chapter', palette: 'garden', collections: ['congratulations', 'seasonal'],
      price: 295, sizes: [['Classic', 295], ['Grand', 415]],
      short: 'Fresh greens and white blooms for new homes, new desks and new beginnings.',
      notes: ['Anthurium', 'Lisianthus', 'Monstera leaf', 'Glass vase'] }),
];

export const moments = [
  { title: 'The first date', line: 'Nervous hands, a small bouquet, a brave hello.', palette: 'blush', href: 'romantic' },
  { title: 'A birthday surprise', line: 'A knock at the door before they’ve finished breakfast.', palette: 'sunlit', href: 'birthday' },
  { title: 'An anniversary', line: 'Another year of choosing each other.', palette: 'burgundy', href: 'anniversary' },
  { title: 'A heartfelt apology', line: 'Sometimes the softest way to start again.', palette: 'rose', href: 'just-because' },
  { title: 'A celebration', line: 'For the promotion, the move, the yes.', palette: 'ivory', href: 'congratulations' },
  { title: 'An unexpected gesture', line: 'No occasion. Just you, remembering them.', palette: 'garden', href: 'just-because' },
];

export const faqs = [
  ['How do I add a personal message?', 'Every product page has a message field. We write it by hand on a card that travels with the flowers.'],
  ['Can I order on WhatsApp?', 'Yes. Use “Order on WhatsApp” on any product, or at checkout, and your order details arrive ready to send.'],
  ['Which areas do you deliver to?', 'TODO: confirm verified delivery coverage with Memories Flowers before launch.'],
  ['Do you offer same-day delivery?', 'TODO: confirm whether same-day delivery is offered and the cut-off time.'],
  ['Will my bouquet look exactly like the photo?', 'Each arrangement is composed by hand from the freshest stems available, so small variations in shade and form are part of its character. The style, palette and size stay true to the photograph.'],
  ['How do I care for my flowers?', 'Trim stems at an angle, use fresh cool water every two days, and keep them away from direct sun and air-conditioning vents.'],
  ['Can I change or cancel an order?', 'TODO: add the verified change and cancellation policy.'],
];
