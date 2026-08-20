import { env } from '../../config/env';
import type { EventProvider, EventSearchParams, NormalizedEvent } from './EventProvider';

type TicketmasterEvent = {
  id?: string;
  name?: string;
  url?: string;
  info?: string;
  description?: string;
  images?: Array<{ url?: string; width?: number }>;
  dates?: { start?: { localDate?: string; localTime?: string } };
  _embedded?: {
    venues?: Array<{ name?: string; city?: { name?: string }; country?: { name?: string } }>;
  };
  classifications?: Array<{ segment?: { name?: string }; genre?: { name?: string } }>;
  priceRanges?: Array<{ min?: number; max?: number }>;
};

type TicketmasterResponse = { _embedded?: { events?: TicketmasterEvent[] } };

export class TicketmasterProvider implements EventProvider {
  private readonly baseUrl = env.EVENT_API_BASE_URL.replace(/\/$/, '');

  private async request(path: string, params: Record<string, string>): Promise<TicketmasterResponse | TicketmasterEvent | null> {
    const url = new URL(`${this.baseUrl}${path}`);
    url.search = new URLSearchParams({ ...params, apikey: env.EVENT_API_KEY }).toString();
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Ticketmaster API returned HTTP ${response.status}`);
    }
    return response.json() as Promise<TicketmasterResponse | TicketmasterEvent>;
  }

  private normalize(event: TicketmasterEvent): NormalizedEvent {
    const venue = event._embedded?.venues?.[0];
    const classification = event.classifications?.[0];
    const prices = event.priceRanges ?? [];
    const image = [...(event.images ?? [])].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.url ?? null;

    return {
      id: `ticketmaster_${event.id ?? ''}`,
      externalId: event.id ?? '',
      title: event.name ?? 'Untitled event',
      description: event.info ?? event.description ?? null,
      image,
      date: event.dates?.start?.localDate ?? null,
      time: event.dates?.start?.localTime ?? null,
      venue: venue?.name ?? null,
      city: venue?.city?.name ?? null,
      country: venue?.country?.name ?? null,
      category: classification?.segment?.name ?? null,
      genre: classification?.genre?.name ?? null,
      priceMin: prices.length ? Math.min(...prices.map((price) => price.min ?? 0)) : null,
      priceMax: prices.length ? Math.max(...prices.map((price) => price.max ?? 0)) : null,
      source: 'TICKETMASTER',
      sourceUrl: event.url ?? null,
    };
  }

  async listEvents(params: EventSearchParams): Promise<NormalizedEvent[]> {
    const response = await this.request('/events.json', {
      keyword: params.search ?? '',
      city: params.city ?? '',
      classificationName: params.category ?? '',
      genreId: params.genre ?? '',
      startDateTime: params.date ? `${params.date}T00:00:00Z` : new Date().toISOString(),
      sort: params.sort ?? 'date,asc',
      page: String(params.page ?? 0),
      size: String(params.size ?? 20),
    }) as TicketmasterResponse;

    return (response._embedded?.events ?? []).map((event) => this.normalize(event));
  }

  async getEventById(id: string): Promise<NormalizedEvent | null> {
    const response = await this.request(`/events/${encodeURIComponent(id)}.json`, {}) as TicketmasterEvent | null;
    return response && 'id' in response ? this.normalize(response) : null;
  }
}