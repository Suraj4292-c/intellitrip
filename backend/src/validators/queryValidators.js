const { z } = require('zod');

const page = z.coerce.number().int().min(1).max(10000).default(1).catch(1);
const limit = z.coerce.number().int().min(1).max(100).default(24).catch(24);
const search = z.string().trim().max(80).optional();

module.exports = {
  pageQuery: z.object({ page, limit, search }),
  destinationQuery: z.object({ page, limit, search, featured: z.enum(['true', 'false']).optional(), tag: z.string().max(40).optional() }),
  placeQuery: z.object({
    page,
    limit,
    search,
    destinationId: z.string().uuid().optional(),
    category: z.string().max(40).optional(),
    type: z.enum(['POPULAR', 'HIDDEN_GEM']).optional(),
  }),
  coordsQuery: z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) }),
};
