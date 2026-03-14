import { Badge } from '../ui/Badge';

const statusVariantMap = {
  draft: 'neutral',
  waiting: 'warning',
  ready: 'info',
  done: 'success',
  canceled: 'danger',
};

export function StatusBadge({ status }) {
  const normalizedStatus = String(status ?? 'draft').toLowerCase();
  const variant = statusVariantMap[normalizedStatus] ?? 'neutral';

  return <Badge variant={variant}>{normalizedStatus}</Badge>;
}
