
import { z } from 'zod';
import { insertTargetSchema, targets, breaches, transactions, logs } from './schema';

export const api = {
  targets: {
    search: {
      method: 'POST' as const,
      path: '/api/targets/search',
      input: z.object({ username: z.string(), platform: z.string() }),
      responses: {
        200: z.custom<typeof targets.$inferSelect>(),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/targets/:id',
      responses: {
        200: z.custom<typeof targets.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
  },
  breaches: {
    create: {
      method: 'POST' as const,
      path: '/api/breaches',
      input: z.object({ targetId: z.number(), type: z.enum(['FULL_OWN', 'ANON_ACC']) }),
      responses: {
        201: z.custom<typeof breaches.$inferSelect>(),
      },
    },
    status: {
      method: 'GET' as const,
      path: '/api/breaches/:id',
      responses: {
        200: z.custom<typeof breaches.$inferSelect>(),
      },
    },
  },
  treasury: {
    list: {
      method: 'GET' as const,
      path: '/api/treasury',
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/targets/:id/logs',
      responses: {
        200: z.array(z.custom<typeof logs.$inferSelect>()),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
