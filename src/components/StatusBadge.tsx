import { VERIFICATION_LABELS, type VerificationStatus } from '../domain/aircraft';

export function StatusBadge({ status }: { status: VerificationStatus }) {
  return <span className={`badge badge-${status}`}>{VERIFICATION_LABELS[status]}</span>;
}
