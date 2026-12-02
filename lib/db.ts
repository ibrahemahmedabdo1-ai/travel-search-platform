import postgres from "postgres";

const globalForDb = globalThis as typeof globalThis & {
  wayfareSql?: ReturnType<typeof postgres>;
};

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured");
  if (!globalForDb.wayfareSql) {
    globalForDb.wayfareSql = postgres(url, {
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
    });
  }
  return globalForDb.wayfareSql;
}
