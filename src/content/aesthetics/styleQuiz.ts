/**
 * Find my interior style. Customers answer in terms of what they like to see, never in design vocabulary, and each answer
 * adds weight to a few plain "traits". An aesthetic lists its own traits, so a new aesthetic joins the quiz by listing them.
 * The colour bands are the palette of the look, not a photograph of a room: no stock photo shows these styles.
 */
export interface QuizOption {
  id: string;
  label: string;
  hint: string;
  /** Colours shown with the option. */
  colours: string[];
  traits: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export const styleQuiz: QuizQuestion[] = [
  {
    id: 'feel',
    question: 'Which feels most like your kind of home?',
    options: [
      { id: 'warm', label: 'Warm and natural', hint: 'Wood, soft neutral colours, simple furniture', colours: ['#F3ECDC', '#D8C7A8', '#B5835A'], traits: ['warm', 'natural', 'simple', 'neutral'] },
      { id: 'premium', label: 'Premium and elegant', hint: 'Marble-look finishes, rich materials, statement details', colours: ['#EFEAE0', '#2D2A27', '#B8955A'], traits: ['premium', 'polished', 'rich'] },
      { id: 'bright', label: 'Bright and simple', hint: 'Light colours, practical furniture', colours: ['#F5F2EA', '#D2DCD6', '#C9AE8B'], traits: ['bright', 'simple', 'functional', 'light'] },
      { id: 'earthy', label: 'Earthy and organic', hint: 'Plants, natural textures, rounded shapes', colours: ['#C26E4D', '#EAD9BD', '#6E8A5C'], traits: ['earthy', 'natural', 'organic', 'textured'] },
    ],
  },
  {
    id: 'material',
    question: 'Which would you rather see in your living room?',
    options: [
      { id: 'wood', label: 'Warm wooden furniture', hint: 'Natural-looking wood finishes', colours: ['#B5835A', '#C9A878', '#6F4E37'], traits: ['warm', 'natural'] },
      { id: 'marble', label: 'Marble-look and polished finishes', hint: 'Smooth, shiny, premium surfaces', colours: ['#ECE9E3', '#B8B0A2', '#B8955A'], traits: ['premium', 'polished'] },
      { id: 'pale', label: 'Pale wood and white', hint: 'Light, airy and easy to keep clean', colours: ['#F7F5EF', '#D9C39D', '#DCDCD8'], traits: ['bright', 'light', 'functional'] },
      { id: 'handmade', label: 'Handmade textures', hint: 'Cane, jute, clay and plaster', colours: ['#CDB88F', '#C58B6B', '#8C6B48'], traits: ['earthy', 'textured', 'organic'] },
    ],
  },
  {
    id: 'clutter',
    question: 'How do you like your rooms to look?',
    options: [
      { id: 'simple', label: 'Simple and uncluttered', hint: 'Few objects, lots of closed storage', colours: ['#F4EFE6', '#D8C7A8'], traits: ['simple', 'calm'] },
      { id: 'balanced', label: 'Calm, with some character', hint: 'A few chosen pieces and a little texture', colours: ['#F3EBDA', '#B58F5E'], traits: ['soft', 'warm', 'textured'] },
      { id: 'rich', label: 'Richly finished', hint: 'Statement lights, deep colours, bold features', colours: ['#2D2A27', '#B8955A'], traits: ['rich', 'bold', 'deep', 'premium'] },
    ],
  },
  {
    id: 'colour',
    question: 'Which colour palette feels most like your home?',
    options: [
      { id: 'neutral', label: 'Soft neutrals', hint: 'Cream, beige and warm white', colours: ['#F3ECDC', '#D8C7A8', '#EEE3CB'], traits: ['neutral', 'warm', 'soft', 'calm'] },
      { id: 'light', label: 'White and pale tones', hint: 'Whites, light greys and pale green', colours: ['#F5F2EA', '#DCDCD8', '#D2DCD6'], traits: ['bright', 'light', 'simple'] },
      { id: 'earth', label: 'Earthy colours', hint: 'Terracotta, clay and moss green', colours: ['#C26E4D', '#C58B6B', '#6E8A5C'], traits: ['earthy', 'warm', 'natural'] },
      { id: 'deep', label: 'Deep and rich colours', hint: 'Charcoal, dark brown and gold', colours: ['#2D2A27', '#3A2F28', '#B8955A'], traits: ['deep', 'rich', 'bold', 'premium'] },
    ],
  },
];

/** What each trait means in a sentence, used to say why a style was suggested. */
export const traitPhrase: Record<string, string> = {
  warm: 'warm, welcoming colours and wood',
  natural: 'natural materials',
  simple: 'simple, uncluttered rooms',
  neutral: 'soft neutral colours',
  calm: 'calm rooms',
  premium: 'premium finishes',
  polished: 'polished surfaces',
  rich: 'rich, finished details',
  deep: 'deep colours',
  bold: 'a few bold features',
  bright: 'bright, airy rooms',
  light: 'light colours',
  functional: 'practical furniture',
  soft: 'soft textures',
  earthy: 'earthy colours',
  organic: 'rounded, organic shapes',
  textured: 'handmade textures',
};
