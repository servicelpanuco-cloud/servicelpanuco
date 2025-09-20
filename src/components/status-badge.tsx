import { Badge } from '@/components/ui/badge';
import { type RepairStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const statusConfig: Record<RepairStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'accent' }> = {
  'Pendiente': { label: 'Pendiente', variant: 'secondary' },
  'En Proceso': { label: 'En Proceso', variant: 'outline' },
  'Esperando Pieza': { label: 'Esperando Pieza', variant: 'secondary' },
  'Listo para Retirar': { label: 'Listo para Retirar', variant: 'default' },
  'Entregado': { label: 'Entregado', variant: 'accent' },
  'Cancelado': { label: 'Cancelado', variant: 'destructive' },
};

const StatusBadge = ({ status, className }: { status: RepairStatus; className?: string }) => {
  const config = statusConfig[status] || { label: status, variant: 'outline' };
  return (
    <Badge variant={config.variant} className={cn('font-semibold', className)}>
      {config.label}
    </Badge>
  );
};

export default StatusBadge;
