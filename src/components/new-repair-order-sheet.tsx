
'use client';

import * as React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetClose
} from '@/components/ui/sheet';
import RepairOrderForm from './repair-order-form';
import { RepairOrder } from '@/lib/types';

interface NewRepairOrderSheetProps {
  children: React.ReactNode;
  onAddOrder: (order: Omit<RepairOrder, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
  orders: RepairOrder[];
}

export function NewRepairOrderSheet({ children, onAddOrder, orders }: NewRepairOrderSheetProps) {
  const [open, setOpen] = React.useState(false);

  const handleFormSubmit = (order: Omit<RepairOrder, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    onAddOrder(order);
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="sm:max-w-2xl w-full flex flex-col">
        <SheetHeader>
          <SheetTitle className="font-headline">Registrar Nueva Orden de Reparación</SheetTitle>
          <SheetDescription>
            Complete los detalles para crear un nuevo ticket de reparación.
          </SheetDescription>
        </SheetHeader>
        <div className="overflow-y-auto flex-1 -mx-6">
            <RepairOrderForm onFormSubmit={handleFormSubmit} orders={orders} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
