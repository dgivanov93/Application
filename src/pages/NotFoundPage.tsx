import { paths } from '../app/router';
import { PageHeader } from '../components/PageHeader';

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <a className="btn btn-primary" href={paths.dashboard}>
        Go to Dashboard
      </a>
    </>
  );
}
