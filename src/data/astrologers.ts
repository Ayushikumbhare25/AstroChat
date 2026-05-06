export type Astrologer = {
  id: string;
  name: string;
  expertise: string[];
  languages: string[];
  experience: number; // years
  rating: number; // 0-5
  reviews: number;
  pricePerMin: number; // in INR
  online: boolean;
  busy?: boolean;
  avatar: string; // initials fallback color seed
  bio: string;
};

export const astrologers: Astrologer[] = [
  {
    id: "acharya-priya",
    name: "Acharya Priya",
    expertise: ["Vedic", "Love", "Career"],
    languages: ["Hindi", "English"],
    experience: 12,
    rating: 4.9,
    reviews: 2840,
    pricePerMin: 25,
    online: true,
    avatar: "AP",
    bio: "Expert in Vedic astrology and relationship guidance with 12+ years of experience helping clients find clarity.",
  },
  {
    id: "pandit-rohan",
    name: "Pandit Rohan Sharma",
    expertise: ["Numerology", "Tarot"],
    languages: ["Hindi", "English", "Punjabi"],
    experience: 8,
    rating: 4.7,
    reviews: 1520,
    pricePerMin: 18,
    online: true,
    busy: true,
    avatar: "PR",
    bio: "Numerology and tarot specialist focused on career and financial decisions.",
  },
  {
    id: "guru-meera",
    name: "Guru Meera Devi",
    expertise: ["KP", "Marriage", "Family"],
    languages: ["Tamil", "English", "Telugu"],
    experience: 20,
    rating: 5.0,
    reviews: 4310,
    pricePerMin: 40,
    online: true,
    avatar: "GM",
    bio: "Two decades of expertise in KP astrology and marriage compatibility analysis.",
  },
  {
    id: "astro-vikram",
    name: "Astro Vikram",
    expertise: ["Vastu", "Career"],
    languages: ["Hindi", "Marathi"],
    experience: 6,
    rating: 4.5,
    reviews: 890,
    pricePerMin: 15,
    online: false,
    avatar: "AV",
    bio: "Vastu consultant blending traditional principles with modern lifestyle.",
  },
  {
    id: "shree-ananya",
    name: "Shree Ananya",
    expertise: ["Love", "Tarot", "Reiki"],
    languages: ["English", "Bengali"],
    experience: 10,
    rating: 4.8,
    reviews: 2105,
    pricePerMin: 22,
    online: true,
    avatar: "SA",
    bio: "Tarot reader and energy healer specializing in love and emotional well-being.",
  },
  {
    id: "jyotish-arvind",
    name: "Jyotish Arvind",
    expertise: ["Vedic", "Horary", "Finance"],
    languages: ["Hindi", "English", "Sanskrit"],
    experience: 25,
    rating: 4.9,
    reviews: 5670,
    pricePerMin: 50,
    online: false,
    avatar: "JA",
    bio: "Senior Vedic astrologer with deep knowledge of horary and financial astrology.",
  },
  {
    id: "tarot-neha",
    name: "Tarot Neha",
    expertise: ["Tarot", "Love"],
    languages: ["English", "Hindi"],
    experience: 5,
    rating: 4.6,
    reviews: 640,
    pricePerMin: 12,
    online: true,
    avatar: "TN",
    bio: "Quick, accurate tarot insights for love, career and life decisions.",
  },
  {
    id: "acharya-deepak",
    name: "Acharya Deepak",
    expertise: ["Vedic", "Gemstones"],
    languages: ["Hindi", "Gujarati"],
    experience: 15,
    rating: 4.8,
    reviews: 3120,
    pricePerMin: 30,
    online: true,
    avatar: "AD",
    bio: "Gemstone and remedial astrology expert with 15 years of practice.",
  },
];

export const getAstrologerById = (id: string) =>
  astrologers.find((a) => a.id === id);
