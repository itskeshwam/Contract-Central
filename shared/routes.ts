import { z } from 'zod';
import { 
  insertBlueprintSchema, 
  insertFieldSchema, 
  insertContractSchema,
  blueprints, 
  fields, 
  contracts, 
  contractFieldValues 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  badRequest: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  blueprints: {
    list: {
      method: 'GET' as const,
      path: '/api/blueprints',
      responses: {
        200: z.array(z.custom<any>()), // Returns Blueprint[]
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/blueprints/:id',
      responses: {
        200: z.custom<any>(), // Returns BlueprintWithFields
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/blueprints',
      input: insertBlueprintSchema.extend({
        fields: z.array(insertFieldSchema.omit({ blueprintId: true }))
      }),
      responses: {
        201: z.custom<any>(), // Returns BlueprintWithFields
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/blueprints/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  contracts: {
    list: {
      method: 'GET' as const,
      path: '/api/contracts',
      responses: {
        200: z.array(z.custom<any>()), // Returns ContractWithDetails[]
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/contracts/:id',
      responses: {
        200: z.custom<any>(), // Returns ContractWithDetails
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/contracts',
      input: insertContractSchema.extend({
        fieldValues: z.array(z.object({ fieldId: z.number(), value: z.string() }))
      }),
      responses: {
        201: z.custom<any>(), // Returns ContractWithDetails
        400: errorSchemas.validation,
      },
    },
    transition: {
      method: 'POST' as const,
      path: '/api/contracts/:id/transition',
      input: z.object({
        action: z.enum(['approve', 'send', 'sign', 'lock', 'revoke'])
      }),
      responses: {
        200: z.custom<any>(), // Returns ContractWithDetails
        400: errorSchemas.badRequest,
        404: errorSchemas.notFound,
      },
    },
  },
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
