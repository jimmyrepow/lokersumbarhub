export async function withDbRetry<T>(fn: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const code = (error as { code?: string })?.code;
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      const transient =
        code === "P2024" ||
        code === "P1001" ||
        code === "P1002" ||
        message.includes("timed out fetching a new connection") ||
        message.includes("connection pool");
      if (!transient || attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  throw lastError;
}
