import type { Failure } from '../failureOf';
import { PageHead } from './PageHead';

export const ErrorPage = ({ status, message }: Failure) => (
  <>
    <PageHead title={message} />
    <p class="muted">Error {status}</p>
  </>
);
