import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';

interface CompanyStatusBadgeProps {
  status: string;
}

function resolveStatusConfig(status: string): {
  variant: BadgeProps['variant'];
  icon: typeof CheckCircle2;
} {
  const normalized = status.trim().toLowerCase();
  if (normalized === 'active') {
    return { variant: 'emerald', icon: CheckCircle2 };
  }
  if (normalized === 'strike off' || normalized === 'struck off') {
    return { variant: 'red', icon: XCircle };
  }
  if (normalized === 'under liquidation') {
    return { variant: 'amber', icon: AlertTriangle };
  }
  if (normalized === 'amalgamated') {
    return { variant: 'indigo', icon: ArrowRightLeft };
  }
  return { variant: 'neutral', icon: ArrowRightLeft };
}

export function CompanyStatusBadge({ status }: CompanyStatusBadgeProps) {
  const { variant, icon: Icon } = resolveStatusConfig(status);

  return (
    <Badge variant={variant}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </Badge>
  );
}
