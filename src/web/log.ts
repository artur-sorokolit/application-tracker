type LogFields = Record<string, string | number | undefined>;

const describeFailure = (error: unknown): LogFields =>
  error instanceof Error
    ? { errorName: error.name, errorMessage: error.message, errorStack: error.stack }
    : { errorMessage: String(error) };

export const logFailure = (event: string, error: unknown): void =>
  console.error({ event, ...describeFailure(error) });
