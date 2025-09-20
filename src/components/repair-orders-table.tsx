
'use client';

import * as React from 'react';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
} from '@/components/ui/collapsible';
import { ChevronDown, Phone, Wrench, User, Calendar, MessageSquare, DollarSign, Trash2, Mail, FileText, Pencil } from 'lucide-react';
import { type RepairOrder, type RepairStatus, type CompanySettings } from '@/lib/types';
import StatusUpdateGenerator from './status-update-generator';
import { Input } from '@/components/ui/input';
import StatusBadge from './status-badge';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import Link from 'next/link';
import { EditRepairOrderSheet } from './edit-repair-order-sheet';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { initialCompanySettings } from '@/lib/data';

interface RepairOrdersTableProps {
  orders: RepairOrder[];
  onDeleteOrder: (orderId: string) => void;
  onUpdateOrder: (order: RepairOrder) => void;
}

export default function RepairOrdersTable({ orders, onDeleteOrder, onUpdateOrder }: RepairOrdersTableProps) {
  const [filter, setFilter] = React.useState('');
  const [openRows, setOpenRows] = React.useState<Record<string, boolean>>({});
  const [settings] = useLocalStorage<CompanySettings>('companySettings', initialCompanySettings);

  const toggleRow = (orderId: string) => {
    setOpenRows(prev => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const filteredOrders = orders.filter(
    (order) =>
      order.customerName.toLowerCase().includes(filter.toLowerCase()) ||
      order.customerPhone.includes(filter) ||
      (order.customerEmail || '').toLowerCase().includes(filter.toLowerCase()) ||
      order.deviceModel.toLowerCase().includes(filter.toLowerCase()) ||
      order.id.toLowerCase().includes(filter.toLowerCase())
  );
  
  const handleStatusUpdate = (orderId: string, newStatus: RepairStatus) => {
    const orderToUpdate = orders.find(o => o.id === orderId);
    if (orderToUpdate) {
      onUpdateOrder({
        ...orderToUpdate,
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const getWhatsAppReceiptHref = (order: RepairOrder) => {
    const cleanPhone = order.customerPhone.replace(/\D/g, '');
    const phoneWithCountryCode = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;
    
    const message = [
        `*Orden de Trabajo - ${settings.name}*`,
        ``,
        `Hola ${order.customerName}, hemos recibido tu dispositivo.`,
        ``,
        `*ID de Orden:* ${order.id}`,
        `*Dispositivo:* ${order.deviceType} ${order.deviceBrand} ${order.deviceModel}`,
        `*Problema Reportado:* ${order.problemReported}`,
        order.problemDetails ? `*Detalles:* ${order.problemDetails}` : null,
        `*Fecha de Ingreso:* ${new Date(order.createdAt).toLocaleDateString('es-MX')}`,
        ``,
        `Gracias por su preferencia. Le aseguramos nuestro mejor servicio profesional. Por favor, conserve este mensaje como comprobante de su orden de trabajo.`,
        ``,
        `Atentamente,`,
        `El equipo de ${settings.name}`
    ].filter(line => line !== null).join('\n');

    return `https://wa.me/${phoneWithCountryCode}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="space-y-4">
      <Input
        placeholder="Buscar por cliente, teléfono, email, modelo o ID..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="max-w-sm"
      />
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead className="hidden sm:table-cell">ID</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Dispositivo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right hidden md:table-cell">Precio</TableHead>
              <TableHead className="w-24 text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.map((order) => (
              <React.Fragment key={order.id}>
                <TableRow>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => toggleRow(order.id)}>
                      <ChevronDown className={cn('h-4 w-4 transition-transform', { 'rotate-180': openRows[order.id] })} />
                      <span className="sr-only">Toggle</span>
                    </Button>
                  </TableCell>
                  <TableCell className="font-medium hidden sm:table-cell">{order.id}</TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>{`${order.deviceBrand} ${order.deviceModel}`}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-right hidden md:table-cell">
                    ${((order.price ?? 0) + (order.parts?.reduce((acc, p) => acc + p.price, 0) ?? 0)).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                     <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button variant="ghost" size="icon">
                            <Trash2 className="w-4 h-4 text-destructive" />
                         </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta acción no se puede deshacer. Esto eliminará permanentemente la orden de reparación.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => onDeleteOrder(order.id)}>Eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
                
                <TableRow>
                  <TableCell colSpan={7} className="p-0 border-none">
                    <Collapsible open={openRows[order.id] || false}>
                        <CollapsibleContent>
                            <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 bg-muted/20">
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-semibold font-headline">Detalles de la Orden</h4>
                                  <div className="flex flex-wrap items-center gap-2">
                                     <EditRepairOrderSheet order={order} onUpdateOrder={onUpdateOrder}>
                                        <Button variant="outline" size="sm">
                                            <Pencil className="mr-2 h-4 w-4" />
                                            Editar
                                        </Button>
                                    </EditRepairOrderSheet>
                                    <Link href={`/invoice/${order.id}`} passHref>
                                      <Button variant="outline" size="sm">
                                          <FileText className="mr-2 h-4 w-4" />
                                          Ver Factura
                                      </Button>
                                    </Link>
                                    <Button asChild variant="outline" size="sm">
                                        <a href={getWhatsAppReceiptHref(order)} target="_blank" rel="noopener noreferrer" title="Enviar recibo por WhatsApp">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="mr-2 h-4 w-4">
                                                <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232"/>
                                            </svg>
                                            Enviar Recibo
                                        </a>
                                    </Button>
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="flex items-center gap-2 font-semibold text-muted-foreground"><User className="w-4 h-4" /> Cliente:</div>
                                    <div>{order.customerName}</div>
                                    <div className="flex items-center gap-2 font-semibold text-muted-foreground"><Phone className="w-4 h-4" /> Teléfono:</div>
                                    <div>{order.customerPhone}</div>
                                    {order.customerEmail && <>
                                        <div className="flex items-center gap-2 font-semibold text-muted-foreground"><Mail className="w-4 h-4" /> Correo:</div>
                                        <div>{order.customerEmail}</div>
                                    </>}
                                    <div className="flex items-center gap-2 font-semibold text-muted-foreground"><Wrench className="w-4 h-4" /> Problema:</div>
                                    <div>{order.problemReported}{order.problemDetails && `: ${order.problemDetails}`}</div>
                                    <div className="flex items-center gap-2 font-semibold text-muted-foreground"><Calendar className="w-4 h-4" /> Recibido:</div>
                                    <div>{new Date(order.createdAt).toLocaleString()}</div>
                                    <div className="flex items-center gap-2 font-semibold text-muted-foreground"><DollarSign className="w-4 h-4" /> Precio Base:</div>
                                    <div>${order.price?.toFixed(2) ?? 'N/A'}</div>
                                    {order.parts && order.parts.length > 0 && <>
                                        <div className="flex items-center col-span-2 gap-2 mt-2 font-semibold text-muted-foreground"><Wrench className="w-4 h-4" /> Repuestos:</div>
                                        <div className="col-span-2 text-xs">
                                            {order.parts.map(p => `${p.name} ($${p.price.toFixed(2)})`).join(', ')}
                                        </div>
                                    </>}
                                    {order.technicianDiagnosis && <>
                                        <div className="flex items-center col-span-2 gap-2 mt-2 font-semibold text-muted-foreground"><MessageSquare className="w-4 h-4" /> Diagnóstico:</div>
                                        <div className="col-span-2 p-2 text-sm border rounded-md bg-background">{order.technicianDiagnosis}</div>
                                    </>}
                                </div>
                              </div>
                              <div className="space-y-4">
                                <h4 className="font-semibold font-headline">Notificación al Cliente</h4>
                                <StatusUpdateGenerator order={order} onStatusUpdate={handleStatusUpdate} />
                              </div>
                            </div>
                        </CollapsibleContent>
                    </Collapsible>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
        {filteredOrders.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            No se encontraron órdenes de reparación.
          </div>
        )}
      </div>
    </div>
  );
}
