/**
 * Photographs hosted on Cloudinary (account pcxvleoa, folder velora/app) so the app bundle stays small. Each one was chosen
 * because it shows what its section is about, and is used in one place:
 * - aesthetics: the hero and the cards of each style
 * - services: the gallery of False Ceiling and Modular Kitchen
 * - rooms: the hero of each room page and the room card on Home
 * Sources are free-to-use Pexels photographs; see docs/image-credits.md. optimizedImage() adds format and size transforms.
 */
export const CLOUD_IMG = {
  aestheticsContemporary: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730665/velora/app/aesthetics/contemporary.jpg',
  aestheticsEarthy: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730666/velora/app/aesthetics/earthy.jpg',
  aestheticsJapandi: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730667/velora/app/aesthetics/japandi.jpg',
  aestheticsScandinavian: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730668/velora/app/aesthetics/scandinavian.jpg',
  aestheticsWarmMinimal: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730669/velora/app/aesthetics/warm-minimal.jpg',
  roomsBalcony: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730670/velora/app/rooms/balcony.jpg',
  roomsBathroom: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730671/velora/app/rooms/bathroom.jpg',
  roomsBedroom: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730672/velora/app/rooms/bedroom.jpg',
  roomsDining: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730673/velora/app/rooms/dining.jpg',
  roomsKitchen: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730673/velora/app/rooms/kitchen.jpg',
  roomsLiving: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730674/velora/app/rooms/living.jpg',
  roomsOffice: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730675/velora/app/rooms/office.jpg',
  servicesFalseCeiling1: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730676/velora/app/services/false-ceiling-1.jpg',
  servicesFalseCeiling2: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730677/velora/app/services/false-ceiling-2.jpg',
  servicesModularKitchen1: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730678/velora/app/services/modular-kitchen-1.jpg',
  servicesModularKitchen2: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730678/velora/app/services/modular-kitchen-2.jpg',
} as const;
