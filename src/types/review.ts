/** One review request (`/reviews`): sent after an appointment, a payment, or by hand. */
export type ReviewRequest = {
  id: string;
  source: "appointment" | "payment" | "manual";
  name: string;
  phone: string;
  email: string;
  leadId: string;
  sent: boolean;
  /** Why it wasn't sent ("Asked in the last 90 days."). */
  problem: string;
  rating: number | null;
  feedback: string;
  /** Went on to the business's review page. */
  clicked: boolean;
  sentAt: string;
  ratedAt: string;
  createdAt: string;
};

export type ReviewSettings = {
  enabled: boolean;
  reviewUrl: string;
  businessName: string;
  afterAppointment: boolean;
  afterPayment: boolean;
  delayHours: number;
  sms: boolean;
  email: boolean;
  message: string;
};

export type ReviewSummary = { days: number; sent: number; rated: number; average: number | null; clicked: number; low: number };

export type ReviewsState = { summary: ReviewSummary; requests: ReviewRequest[]; settings: ReviewSettings; delays: number[]; defaultMessage: string };
