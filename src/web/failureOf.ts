import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { TrackerProblem, type ProblemKind } from '../applications/trackerProblem';

export interface Failure {
  status: ContentfulStatusCode;
  message: string;
}

const PROBLEM_STATUSES: Record<ProblemKind, ContentfulStatusCode> = {
  forbidden: 403,
  not_found: 404,
  conflict: 409,
};

const isRefusal = (error: unknown): error is HTTPException =>
  error instanceof HTTPException && error.status < 500;

export const failureOf = (error: unknown): Failure => {
  if (error instanceof TrackerProblem) {
    return { status: PROBLEM_STATUSES[error.kind], message: error.message };
  }
  if (isRefusal(error)) {
    return { status: error.status, message: error.message || 'This request was refused.' };
  }
  return { status: 500, message: 'Something went wrong on the server.' };
};
