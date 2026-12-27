export type ProblemKind = 'forbidden' | 'not_found' | 'conflict';

export class TrackerProblem extends Error {
  constructor(
    readonly kind: ProblemKind,
    message: string
  ) {
    super(message);
    this.name = 'TrackerProblem';
  }
}
