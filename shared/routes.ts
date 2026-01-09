
import { z } from 'zod';
import { insertJobSchema, jobs, logs, artifacts, SCENE_STATES } from './schema';

export const api = {
  jobs: {
    list: {
      method: 'GET' as const,
      path: '/api/jobs',
      responses: {
        200: z.array(z.custom<typeof jobs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/jobs',
      input: insertJobSchema,
      responses: {
        201: z.custom<typeof jobs.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/jobs/:id',
      responses: {
        200: z.custom<typeof jobs.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    updateState: {
      method: 'PATCH' as const,
      path: '/api/jobs/:id/state',
      input: z.object({
        state: z.enum(SCENE_STATES),
      }),
      responses: {
        200: z.custom<typeof jobs.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    stream: {
      method: 'GET' as const,
      path: '/api/jobs/:id/stream',
      responses: {
        200: z.custom<ReadableStream>(),
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/jobs/:id/logs',
      responses: {
        200: z.array(z.custom<typeof logs.$inferSelect>()),
      },
    },
  },
  artifacts: {
    list: {
      method: 'GET' as const,
      path: '/api/artifacts',
      responses: {
        200: z.array(z.custom<typeof artifacts.$inferSelect>()),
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
