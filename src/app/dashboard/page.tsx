
'use client';

import * as React from 'react';
import { PlusCircle, Settings, History, Wrench } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { initialCompanySettings, initialRepairOrders } from "@/lib/data";
import RepairOrdersTable from "@/components/repair-orders-table";
import { NewRepairOrderSheet } from "@/components/new-repair-order-sheet";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { CompanySettings, RepairOrder } from '@/lib/types';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger
} from '@/components/ui/sidebar';
import Logo from '@/components/logo';

export default function DashboardPage() {
  const [orders, setOrders] = useLocalStorage<RepairOrder[]>('repairOrders', initialRepairOrders);
  const [settings] = useLocalStorage<CompanySettings>('companySettings', initialCompanySettings);

  const addRepairOrder = (newOrderData: Omit<RepairOrder, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    const newOrder: RepairOrder = {
      ...newOrderData,
      id: `T-${String(Date.now()).slice(-4)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'Pendiente',
      paymentStatus: 'Pendiente',
    };
    setOrders(prevOrders => [newOrder, ...prevOrders]);
  };

  const deleteRepairOrder = (orderId: string) => {
    setOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
  };
  
  const updateRepairOrder = (updatedOrder: RepairOrder) => {
    setOrders(prevOrders => prevOrders.map(order => 
      order.id === updatedOrder.id ? updatedOrder : order
    ));
  };

  const activeOrders = React.useMemo(() => {
    return orders.filter(order => order.status !== 'Entregado' && order.status !== 'Cancelado');
  }, [orders]);


  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center">
            <div className="group-data-[collapsible=icon]:hidden">
              <Logo logoDataUrl={settings.logoDataUrl} />
            </div>
             <div className="hidden group-data-[collapsible=icon]:block">
              <Logo logoDataUrl={settings.logoDataUrl} className="w-8 h-8" />
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
             <SidebarMenuItem>
               <NewRepairOrderSheet onAddOrder={addRepairOrder} orders={orders}>
                  <SidebarMenuButton tooltip="Nueva Orden">
                    <PlusCircle />
                    <span className="group-data-[collapsible=icon]:hidden">Nueva Orden</span>
                  </SidebarMenuButton>
                </NewRepairOrderSheet>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Historial" asChild>
                <Link href="/history">
                  <History />
                  <span className="group-data-[collapsible=icon]:hidden">Historial</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Administrar Dispositivos" asChild>
                <Link href="/admin">
                  <Wrench />
                  <span className="group-data-[collapsible=icon]:hidden">Dispositivos</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton tooltip="Ajustes" asChild>
                <Link href="/settings">
                  <Settings />
                  <span className="group-data-[collapsible=icon]:hidden">Ajustes</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="mt-auto">
          <ThemeToggle />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex items-center h-16 px-4 border-b bg-background/80 backdrop-blur-sm md:px-6">
            <SidebarTrigger className="md:hidden"/>
            <h1 className="text-xl font-bold ml-2 font-headline">Dashboard</h1>
        </header>
         <main className="flex-1 p-4 md:p-8">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Órdenes de Reparación Activas</CardTitle>
                </CardHeader>
                <CardContent>
                  <RepairOrdersTable 
                    orders={activeOrders} 
                    onDeleteOrder={deleteRepairOrder} 
                    onUpdateOrder={updateRepairOrder}
                  />
                </CardContent>
              </Card>
            </div>
          </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
