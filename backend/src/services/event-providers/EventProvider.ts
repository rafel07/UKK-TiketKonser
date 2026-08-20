export interface NormalizedEvent {
  id: string;
  externalId: string;
  title: string;
  description: string | null;
  image: string | null;
  date: string | null;
  time: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
  category: string | null;
  genre: string | null;
  priceMin: number | null;
  priceMax: number | null;
  source: string;
  sourceUrl: string | null;
}

export interface EventSearchParams {
  search?: string;
  city?: string;
  category?: string;
  genre?: string;
  date?: string;
  sort?: string;
  page?: number;
  size?: number;
}

export interface EventProvider {
  listEvents(params: EventSearchParams): Promise<NormalizedEvent[]>;
  getEventById(id: string): Promise<NormalizedEvent | null>;
}