import test from "node:test";
import assert from "node:assert/strict";
import { buildPaginationMeta, parsePagination } from "../src/utils/pagination.js";

test("parsePagination applies defaults for missing or invalid query values", () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 20, skip: 0 });
  assert.deepEqual(parsePagination({ page: "-2", limit: "abc" }), { page: 1, limit: 20, skip: 0 });
});

test("parsePagination clamps limit to maxLimit and computes skip", () => {
  assert.deepEqual(parsePagination({ page: "1", limit: "500" }), { page: 1, limit: 50, skip: 0 });
  assert.deepEqual(parsePagination({ page: "3", limit: "15" }), { page: 3, limit: 15, skip: 30 });
});

test("buildPaginationMeta computes totalPages and hasMore accurately", () => {
  assert.deepEqual(buildPaginationMeta({ page: 1, limit: 10, total: 0 }), {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasMore: false,
  });
  assert.deepEqual(buildPaginationMeta({ page: 2, limit: 10, total: 25 }), {
    page: 2,
    limit: 10,
    total: 25,
    totalPages: 3,
    hasMore: true,
  });
  assert.deepEqual(buildPaginationMeta({ page: 3, limit: 10, total: 25 }), {
    page: 3,
    limit: 10,
    total: 25,
    totalPages: 3,
    hasMore: false,
  });
});
