/**
 * Photographs hosted on Cloudinary (account pcxvleoa, folder velora/app) so the app bundle stays small. Each one was chosen
 * because it shows what its section is about, and is used in one place:
 * - aesthetics: the hero and the cards of each style
 * - services: the gallery of each service page that has its own photographs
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
  servicesCarpentry1: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732700/velora/app/services/carpentry-1.jpg',
  servicesCarpentry2: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732704/velora/app/services/carpentry-2.jpg',
  servicesCarpentry3: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732706/velora/app/services/carpentry-3.jpg',
  servicesCarpentry4: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732708/velora/app/services/carpentry-4.jpg',
  servicesElectrical1: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732710/velora/app/services/electrical-1.jpg',
  servicesElectrical2: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732712/velora/app/services/electrical-2.jpg',
  servicesElectrical3: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732714/velora/app/services/electrical-3.jpg',
  servicesElectrical4: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732715/velora/app/services/electrical-4.jpg',
  servicesFalseCeiling1: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730676/velora/app/services/false-ceiling-1.jpg',
  servicesFalseCeiling2: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730677/velora/app/services/false-ceiling-2.jpg',
  servicesFalseCeiling3: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732724/velora/app/services/false-ceiling-3.jpg',
  servicesModularKitchen1: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730678/velora/app/services/modular-kitchen-1.jpg',
  servicesModularKitchen2: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796730678/velora/app/services/modular-kitchen-2.jpg',
  servicesModularKitchen3: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732722/velora/app/services/modular-kitchen-3.jpg',
  servicesPlumbing1: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732717/velora/app/services/plumbing-1.jpg',
  servicesPlumbing2: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732719/velora/app/services/plumbing-2.jpg',
  servicesPlumbing3: 'https://res.cloudinary.com/pcxvleoa/image/upload/v1796732720/velora/app/services/plumbing-3.jpg',
} as const;
