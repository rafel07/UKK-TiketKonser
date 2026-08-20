import { env } from '../../config/env';
import { TicketmasterProvider } from './TicketmasterProvider';

export const eventProvider = env.EVENT_API_KEY ? new TicketmasterProvider() : null;