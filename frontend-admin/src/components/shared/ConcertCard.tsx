import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Music } from 'lucide-react';
import type { EventItem } from '../../services/eventData';
import { formatIDR } from '../../services/eventData';
import { StatusBadge, getSlotBadgeInfo } from './StatusBadge';

interface ConcertCardProps {
  event: EventItem;
}

export const ConcertCard: React.FC<ConcertCardProps> = ({ event }) => {
  const totals = event.ticketCategories.reduce(
    (acc, cat) => {
      acc.quota += cat.quota || 0;
      acc.sold += cat.sold || 0;
      return acc;
    },
    { quota: 0, sold: 0 }
  );
  const remaining = Math.max(0, totals.quota - totals.sold);
  const isSoldOut = remaining <= 0;
  const slotBadge = getSlotBadgeInfo(remaining, totals.quota);

  return (
    <div className="concertix-event-card">
      <Link
        to={isSoldOut ? '#' : `/events/${event.id}`}
        onClick={(e) => {
          if (isSoldOut) e.preventDefault();
        }}
        className="card-poster-wrapper"
        aria-disabled={isSoldOut}
      >
        <img
          src={event.posterImage}
          alt={event.title}
          loading="lazy"
          className="card-poster-img"
          style={isSoldOut ? { filter: 'grayscale(0.7)' } : undefined}
        />
        <div className="poster-overlay-gradient"></div>

        <div className="poster-badges">
          <StatusBadge variant={slotBadge.variant} label={slotBadge.label} pulse={slotBadge.pulse} />
        </div>

        <div className="poster-date-chip">
          <span className="chip-day">{event.dayMonth.day}</span>
          <span className="chip-month">{event.dayMonth.month}</span>
        </div>
      </Link>

      <div className="card-details-body">
        <div className="card-category-strip">
          <span className="cat-name">{event.category}</span>
          <span className="dot">&bull;</span>
          <span className="genre-name">{event.genre}</span>
        </div>

        <h3 className="card-event-title">
          <Link to={`/events/${event.id}`} title={event.title}>
            {event.title}
          </Link>
        </h3>

        <div className="card-artist-lineup">
          <Music size={14} className="text-blue" />
          <span>{event.artists.map((a) => a.name).join(', ')}</span>
        </div>

        <div className="card-location-row">
          <MapPin size={14} className="text-muted" />
          <span className="location-name">{event.venueName || event.location}</span>
        </div>

        <div className="card-divider"></div>

        <div className="card-footer-pricing">
          <div className="price-stack">
            <span className="price-label">Mulai dari</span>
            <span className="price-value">{formatIDR(event.priceStart)}</span>
          </div>

          {isSoldOut ? (
            <button
              type="button"
              disabled
              className="btn btn-sm card-action-btn"
              style={{
                minHeight: 44,
                backgroundColor: '#e2e8f0',
                color: '#64748b',
                cursor: 'not-allowed',
              }}
            >
              Sold Out
            </button>
          ) : (
            <Link
              to={`/events/${event.id}`}
              className="btn btn-primary btn-sm card-action-btn"
              style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}
            >
              Beli Tiket <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
