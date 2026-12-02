import "server-only";

export type BookingContact = {
  id: string;
  name: string;
  category: string;
  description: string;
  phone: string | null;
  website: string | null;
};

// Candidate contacts supplied in the event plan. Availability is determined per event.
export const bookingContacts: readonly BookingContact[] = [
  {
    id: "coach-conan",
    name: "Coach Conan",
    category: "Personal training",
    description: "Personal trainer at Elevate Gym, Toya Mall, New Cairo. Focuses on weight loss, muscle building, and body transformation.",
    phone: "011 1934 4441",
    website: "https://www.coachconan.com/"
  },
  {
    id: "ahmad-agami",
    name: "Ahmad Agami",
    category: "Personal training",
    description: "The event plan lists ACE, NSCA, and ISSA certifications and over 15 years of experience.",
    phone: "011 0020 2026",
    website: "https://about.me/agami"
  },
  {
    id: "adham-hassan",
    name: "Adham Hassan",
    category: "Fitness and nutrition",
    description: "Personalized workouts and nutrition plans.",
    phone: "010 9394 4408",
    website: "https://adhaamhassan.wixsite.com/afitness"
  },
  {
    id: "sherif-elfadaly",
    name: "Sherif Elfadaly",
    category: "Sports nutrition and exercise therapy",
    description: "Sports nutrition and exercise therapy.",
    phone: "010 0301 9296",
    website: "https://www.instagram.com/sherif.elfadaly/"
  },
  {
    id: "national-nutrition-institute",
    name: "National Nutrition Institute",
    category: "Nutrition institution",
    description: "Government nutrition institute and potential source of speakers for nutrition-awareness workshops.",
    phone: null,
    website: null
  },
  {
    id: "shady-labib-nutrition",
    name: "Shady Labib Nutrition",
    category: "Nutrition practice",
    description: "Nutrition and wellness practice in Heliopolis with online programs.",
    phone: null,
    website: null
  },
  {
    id: "green-apple-academy",
    name: "Green Apple Academy",
    category: "Nutrition education",
    description: "Nutrition education and training academy and potential source of workshop speakers.",
    phone: null,
    website: null
  }
];

export function getBookingContact(id: string) {
  return bookingContacts.find(contact => contact.id === id);
}
