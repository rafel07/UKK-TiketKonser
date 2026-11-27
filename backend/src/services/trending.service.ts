import { RowDataPacket } from 'mysql2';
import pool from '../config/database';

export interface TrendingConcertItem {
  id: number;
  rank: number;
  title: string;
  location: string;
  event_date: string;
  banner_url: string | null;
  min_price: number;
  total_quota: number;
  remaining_quota: number;
  sold_recent: number;
  is_almost_sold_out: boolean;
  trending_score: number;
}

interface CacheEntry {
  data: TrendingConcertItem[];
  expiresAt: number;
}

const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes cache
let trendingCache: CacheEntry | null = null;

export const getTrendingConcerts = async (limit = 6): Promise<{ items: TrendingConcertItem[]; cached: boolean }> => {
  const now = Date.now();
  if (trendingCache && trendingCache.expiresAt > now) {
    return { items: trendingCache.data.slice(0, limit), cached: true };
  }

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT
       e.id,
       e.title,
       e.location,
       e.event_date,
       e.banner_url,
       COALESCE(MIN(tc.price), 0) AS min_price,
       COALESCE(SUM(tc.quota), 0) AS total_quota,
       COALESCE(SUM(GREATEST(0, tc.quota - tc.sold - COALESCE(tc.held, 0))), 0) AS remaining_quota,
       COALESCE((
         SELECT SUM(oi.quantity)
         FROM order_items oi
         INNER JOIN orders o ON o.id = oi.order_id
         INNER JOIN ticket_categories tc2 ON tc2.id = oi.ticket_category_id
         WHERE tc2.event_id = e.id
           AND o.status IN ('paid', 'VERIFIED', 'COMPLETED', 'pending', 'PENDING')
           AND o.created_at >= DATE_SUB(NOW(), INTERVAL 72 HOUR)
       ), 0) AS sold_recent
     FROM events e
     LEFT JOIN ticket_categories tc ON tc.event_id = e.id
     WHERE (e.lifecycle_status = 'published' OR (e.lifecycle_status IS NULL AND e.status = 'PUBLISHED'))
       AND COALESCE(e.lifecycle_status, '') NOT IN ('sold_out', 'cancelled', 'finished')
     GROUP BY e.id, e.title, e.location, e.event_date, e.banner_url
     HAVING remaining_quota > 0`
  );

  const scored: TrendingConcertItem[] = rows
    .map((r: RowDataPacket) => {
      const totalQuota = Number(r.total_quota || 0);
      const remainingQuota = Number(r.remaining_quota || 0);
      const soldRecent = Number(r.sold_recent || 0);
      const ratio = totalQuota > 0 ? remainingQuota / totalQuota : 1;
      const isAlmostSoldOut = remainingQuota > 0 && (ratio < 0.1 || remainingQuota <= 15);
      const scarcityBonus = isAlmostSoldOut ? 50 : ratio < 0.25 ? 20 : 0;
      const trendingScore = soldRecent * 2 + scarcityBonus;

      return {
        id: Number(r.id),
        rank: 0,
        title: String(r.title),
        location: String(r.location),
        event_date: String(r.event_date),
        banner_url: r.banner_url ? String(r.banner_url) : null,
        min_price: Number(r.min_price || 0),
        total_quota: totalQuota,
        remaining_quota: remainingQuota,
        sold_recent: soldRecent,
        is_almost_sold_out: isAlmostSoldOut,
        trending_score: trendingScore,
      };
    })
    .sort((a: TrendingConcertItem, b: TrendingConcertItem) => b.trending_score - a.trending_score || b.sold_recent - a.sold_recent)
    .map((item: TrendingConcertItem, idx: number) => ({ ...item, rank: idx + 1 }));

  trendingCache = {
    data: scored,
    expiresAt: now + CACHE_TTL_MS,
  };

  return { items: scored.slice(0, limit), cached: false };
};
