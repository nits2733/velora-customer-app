import type {
  Booking,
  BookingCounts,
  BookingStatus,
  Page,
  Quotation,
  ReviewInput,
  TimelineEvent,
} from '@/types/requests';

export type PreferredTimeline = 'ASAP' | 'WITHIN_1_MONTH' | 'ONE_TO_THREE_MONTHS' | 'FLEXIBLE';

/** What a customer sends to start a request. The server assigns the professional; the customer never picks one. */
export interface NewRequest {
  requestType: 'FULL_HOME_PROJECT' | 'INDIVIDUAL_SERVICE';
  /** Required for an individual service. For a full home it is optionally the room. */
  categoryId?: number;
  /** ISO instant, in the future. */
  scheduledAt: string;
  location?: string;
  preferredTimeline?: PreferredTimeline;
  budgetMin?: number;
  budgetMax?: number;
  preferredStyle?: string;
  notes?: string;
  /** Public image URLs, from POST /api/uploads or the design library. */
  inspirationImageUrls?: string[];
  /** A time-sensitive problem. Flags the request and moves it up the queue; it is not an emergency call-out. */
  urgent?: boolean;
  /** The design from the live library the customer liked. It must still be published, or the server answers 404. */
  portfolioItemId?: number;
}

export interface ListParams {
  /** Repeatable server filter. Empty or omitted means every status. */
  status?: readonly BookingStatus[];
  /** Customers only: active requests whose quotation is waiting for an answer. Narrowed by `status`. */
  actionNeeded?: boolean;
  page?: number;
  size?: number;
}

/**
 * Everything the Requests tab needs from the backend. `httpRequestsApi` calls the real endpoints;
 * `mockRequestsApi` answers from memory in the same shapes. Failures are `ApiError`s (a status of 0
 * means the network is unreachable); an answer the app cannot use is a `ContractError`.
 */
export interface RequestsApi {
  create(input: NewRequest): Promise<Booking>;
  list(params?: ListParams): Promise<Page<Booking>>;
  counts(): Promise<BookingCounts>;
  /** 404 when the request does not exist or is not yours: the server does not say which. */
  get(id: number): Promise<Booking>;
  timeline(id: number): Promise<TimelineEvent[]>;
  /** Null when there is no quotation the customer may see yet. */
  quotation(id: number): Promise<Quotation | null>;
  acceptQuotation(id: number): Promise<Quotation>;
  rejectQuotation(id: number, reason?: string): Promise<Quotation>;
  cancel(id: number, reason?: string): Promise<Booking>;
  submitReview(id: number, review: ReviewInput): Promise<void>;
}
