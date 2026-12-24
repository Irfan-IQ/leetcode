import { ProblemMeta } from "../models/index.js";
import { gql } from "./graphql/client.js";
import {
  QUESTION_DIFFICULTY_QUERY,
  RECENT_AC_SUBMISSIONS_QUERY,
} from "./graphql/queries/recentSubmissions.js";

const DIFF_CACHE_MAX = 5000;
const difficultyCache = new Map();

function lruGet(slug) {
  const val = difficultyCache.get(slug);
  if (val === undefined) return undefined;
  difficultyCache.delete(slug);
  difficultyCache.set(slug, val);
  return val;
}

function lruSet(slug, difficulty) {
  if (!difficulty) return;
  if (difficultyCache.has(slug)) {
    difficultyCache.delete(slug);
  } else if (difficultyCache.size >= DIFF_CACHE_MAX) {
    const oldest = difficultyCache.keys().next().value;
    if (oldest !== undefined) difficultyCache.delete(oldest);
  }
  difficultyCache.set(slug, difficulty);
}

async function resolveDifficulties(uniqueSlugs) {
  const diffMap = new Map();
  const missingFromMemory = [];

  for (const slug of uniqueSlugs) {
    const hit = lruGet(slug);
    if (hit !== undefined) diffMap.set(slug, hit);
    else missingFromMemory.push(slug);
  }

  let missingFromDb = missingFromMemory;
  if (missingFromMemory.length > 0) {
    try {
      const docs = await ProblemMeta.find({ titleSlug: { $in: missingFromMemory } })
        .select("titleSlug difficulty")
        .lean();
      for (const doc of docs) {
        if (doc.difficulty) {
          diffMap.set(doc.titleSlug, doc.difficulty);
          lruSet(doc.titleSlug, doc.difficulty);
        }
      }
      missingFromDb = missingFromMemory.filter((slug) => !diffMap.has(slug));
    } catch {
      missingFromDb = missingFromMemory;
    }
  }

  if (missingFromDb.length > 0) {
    const fetchedOps = [];
    await Promise.all(
      missingFromDb.map(async (slug) => {
        try {
          const res = await gql(QUESTION_DIFFICULTY_QUERY, { titleSlug: slug });
          const difficulty = res.question?.difficulty ?? null;
          diffMap.set(slug, difficulty);
          if (difficulty) {
            lruSet(slug, difficulty);
            fetchedOps.push({
              updateOne: {
                filter: { titleSlug: slug },
                update: { $set: { difficulty } },
                upsert: true,
              },
            });
          }
        } catch {
          diffMap.set(slug, null);
        }
      })
    );

    if (fetchedOps.length > 0) {
      try {
        await ProblemMeta.bulkWrite(fetchedOps, { ordered: false });
      } catch {
        // Non-fatal: cache remains valid in memory
      }
    }
  }

  return diffMap;
}

export async function fetchRecent(username, limit = 15, withDifficulty = true) {
  const data = await gql(RECENT_AC_SUBMISSIONS_QUERY, { username, limit });
  const items = data.recentAcSubmissionList ?? [];

  const base = items.map((s) => ({
    id: s.id,
    title: s.title,
    titleSlug: s.titleSlug,
    submittedAt: new Date(Number(s.timestamp) * 1000).toISOString(),
    difficulty: null,
  }));

  if (!withDifficulty || base.length === 0) return base;

  const uniqueSlugs = Array.from(new Set(base.map((b) => b.titleSlug)));
  const diffMap = await resolveDifficulties(uniqueSlugs);

  return base.map((b) => ({ ...b, difficulty: diffMap.get(b.titleSlug) ?? null }));
}
