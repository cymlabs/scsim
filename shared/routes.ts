
import { z } from 'zod';
import { insertTargetSchema, insertBreachSchema, insertTransactionSchema, targets, breaches, transactions, logs } from './schema';

export const api = {
  targets: {
    list: {
      method: 'GET' as const,
      path: '/api/targets',
      responses: {
        200: z.array(z.custom<typeof targets.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/targets',
      input: insertTargetSchema,
      responses: {
        201: z.custom<typeof targets.$inferSelect>(),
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
    update: {
      method: 'PATCH' as const,
      path: '/api/targets/:id',
      input: insertTargetSchema.partial(),
      responses: {
        200: z.custom<typeof targets.$inferSelect>(),
      },
    }
  },
  breaches: {
    create: {
      method: 'POST' as const,
      path: '/api/breaches',
      input: insertBreachSchema,
      responses: {
        201: z.custom<typeof breaches.$inferSelect>(),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/breaches/:id',
      responses: {
        200: z.custom<typeof breaches.$inferSelect>(),
      },
    }
  },
  treasury: {
    list: {
      method: 'GET' as const,
      path: '/api/treasury',
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/treasury',
      input: insertTransactionSchema,
      responses: {
        201: z.custom<typeof transactions.$inferSelect>(),
      },
    }
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/targets/:id/logs',
      responses: {
        200: z.array(z.custom<typeof logs.$inferSelect>()),
      },
    }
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
