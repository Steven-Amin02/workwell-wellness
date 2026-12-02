export const registrationTimes = ['10:00 AM', '5:00 PM', '6:00 PM'] as const;
export const fitnessLevels = ['Beginner', 'Intermediate', 'Advanced'] as const;
export const bookingStatuses = ['not-contacted', 'contacted', 'confirmed'] as const;

export type BookingStatus = (typeof bookingStatuses)[number];
export type EventRegistration = {
  preferredTime: string;
  preferredTimeZone: string | null;
  fitnessLevel: string;
};

export function isBookingStatus(value: string): value is BookingStatus {
  return bookingStatuses.some((status) => status === value);
}
