
'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, History } from 'lucide-react';

import { useLocalStorage } from '@/hooks/use-local-storage';
import { type RepairOrder } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import RepairOrdersTable from '@/components/repair-orders-table';

export default function HistoryPage() {
  const [orders, setOrders] = useLocalStorage<RepairOrder[]>('repairOrders', []);

  const deleteRepairOrder = (orderId: string) => {
    setOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
  };
  
  const updateRepairOrder = (updatedOrder: RepairOrder) => {
    setOrders(prevOrders => prevOrders.map(order => 
      order.id === updatedOrder.id ? updatedOrder : order
    ));
  };

  const completedOrders = React.useMemo(() => {
    return orders.filter(order => order.status === 'Entregado' || order.status === 'Cancelado');
  }, [orders]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 border-b bg-background/80 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2">
            <History className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold font-headline">Historial de Órdenes</h1>
        </div>
        <Link href="/dashboard">
            <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Regresar al Dashboard
            </Button>
        </Link>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Órdenes Completadas y Canceladas</CardTitle>
            </CardHeader>
            <CardContent>
              <RepairOrdersTable 
                orders={completedOrders} 
                onDeleteOrder={deleteRepairOrder} 
                onUpdateOrder={updateRepairOrder}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
