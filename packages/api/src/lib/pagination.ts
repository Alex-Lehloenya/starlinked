import type { PaginatedResponse } from "./schemas/common.js";

export function paginate<T>(
  items: T[],
  page: number,
  limit: number
): PaginatedResponse<T> {
  const offset = (page - 1) * limit;
  const paginatedItems = items.slice(offset, offset + limit);
  const total = items.length;
  const totalPages = Math.ceil(total / limit);

  return {
    data: paginatedItems,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

export async function paginateQuery<T>(
  query: Promise<T[]>,
  page: number,
  limit: number
): Promise<PaginatedResponse<T>> {
  const allItems = await query;
  return paginate(allItems, page, limit);
}
