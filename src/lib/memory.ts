type MemoryStore = {
  signups: { id: string; email: string; created_at: string }[];
  submissions: Record<string, unknown>[];
  searches: Record<string, unknown>[];
  pageviews: { path: string; created_at: string }[];
  sponsorWeeks: Record<string, unknown>[];
  sponsorClicks: { sponsor_slug: string; created_at: string }[];
};

const cache = globalThis as unknown as { iswhatisMemory?: MemoryStore };

export function memoryStore(): MemoryStore {
  cache.iswhatisMemory ??= {
    signups: [],
    submissions: [],
    searches: [],
    pageviews: [],
    sponsorWeeks: [],
    sponsorClicks: [],
  };
  return cache.iswhatisMemory;
}

export function newId(): string {
  return crypto.randomUUID();
}
