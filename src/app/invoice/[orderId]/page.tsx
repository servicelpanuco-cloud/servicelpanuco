
'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { CompanySettings, RepairOrder } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Printer, ArrowLeft, Download, Loader2, Mail } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import Logo from '@/components/logo';
import { initialCompanySettings } from '@/lib/data';

function InvoicePage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.orderId as string;
  const [orders, setOrders] = useLocalStorage<RepairOrder[]>('repairOrders', []);
  const [settings] = useLocalStorage<CompanySettings>('companySettings', initialCompanySettings);
  const [order, setOrder] = React.useState<RepairOrder | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    const foundOrder = orders.find(o => o.id === orderId);
    if (foundOrder) {
      setOrder(foundOrder);
    }
  }, [orders, orderId]);

  const totalCost = React.useMemo(() => {
    if (!order) return 0;
    const partsCost = order.parts?.reduce((sum, part) => sum + part.price, 0) ?? 0;
    return (order.price ?? 0) + partsCost;
  }, [order]);

  const handlePaymentStatusChange = (paid: boolean) => {
    if (!order) return;
    const newStatus = paid ? 'Pagado' : 'Pendiente';
    const updatedOrder: RepairOrder = { 
        ...order, 
        paymentStatus: newStatus, 
        updatedAt: new Date().toISOString() 
    };

    if (!paid) {
        delete updatedOrder.paymentMethod;
        delete updatedOrder.paymentReference;
    }
    
    setOrder(updatedOrder);

    setOrders(prevOrders => {
      return prevOrders.map(o => o.id === orderId ? updatedOrder : o);
    });
  };

  const handlePaymentDetailsChange = (updates: Partial<Pick<RepairOrder, 'paymentMethod' | 'paymentReference'>>) => {
    if (!order) return;
    
    const updatedOrder = { 
        ...order, 
        ...updates, 
        updatedAt: new Date().toISOString() 
    };

    if (updates.paymentMethod === 'Efectivo') {
        updatedOrder.paymentReference = '';
    }
    
    setOrder(updatedOrder);

    setOrders(prevOrders => {
      return prevOrders.map(o => o.id === orderId ? updatedOrder : o);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const input = document.getElementById('invoice-content');
    if (!input || !order) return;

    setIsGeneratingPdf(true);
    toast({ title: 'Generando PDF...', description: 'Por favor espere un momento.' });

    // Temporarily set a white background for the capture
    const originalBackgroundColor = input.style.backgroundColor;
    input.style.backgroundColor = '#ffffff';


    html2canvas(input, {
        scale: 2,
        useCORS: true, 
        // Force a white background for PDF generation, just in case
        backgroundColor: '#ffffff'
    }).then(canvas => {
        // Restore original background color
        input.style.backgroundColor = originalBackgroundColor;

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4'
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const contentHeight = (canvas.height * pdfWidth) / canvas.width;
        const pdfHeight = pdf.internal.pageSize.getHeight();

        // If content is taller than one page, it will be scaled down to fit.
        const finalHeight = contentHeight > pdfHeight ? pdfHeight : contentHeight;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, finalHeight);
        pdf.save(`Factura-${order.id}.pdf`);

    }).catch(err => {
        console.error("Error generating PDF", err);
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo generar el PDF.' });
         // Restore original background color in case of error
        input.style.backgroundColor = originalBackgroundColor;
    }).finally(() => {
        setIsGeneratingPdf(false);
    });
  };

  const getWhatsAppInvoiceHref = () => {
    if (!order) return '';
    const cleanPhone = order.customerPhone.replace(/\D/g, '');
    const phoneWithCountryCode = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;

    const message = [
      `*Factura de Reparación - ${settings.name}*`,
      ``,
      `Hola ${order.customerName},`,
      `Adjuntamos los detalles de su factura para la orden *#${order.id}*.`,
      ``,
      `*Dispositivo:* ${order.deviceType} ${order.deviceBrand} ${order.deviceModel}`,
      `*Total a Pagar:* $${totalCost.toFixed(2)}`,
      `*Estado del Pago:* ${order.paymentStatus}`,
      ``,
      `Puede ver, descargar o imprimir su factura completa desde una computadora o visitando nuestro local.`,
      `*Dirección:* ${settings.address}`,
      ``,
      `Gracias por su preferencia.`,
      `El equipo de ${settings.name}`
    ].filter(Boolean).join('\n');

    return `https://wa.me/${phoneWithCountryCode}?text=${encodeURIComponent(message)}`;
  };
  
  const getEmailHref = () => {
    if (!order || !order.customerEmail) return '';
    
    const subject = `Factura de su reparación #${order.id} - ${settings.name}`;
    
    const body = [
        `Hola ${order.customerName},`,
        ``,
        `Adjuntamos un resumen de su factura para la orden de reparación #${order.id}.`,
        ``,
        `-----------------------------`,
        `DETALLES DE LA FACTURA`,
        `-----------------------------`,
        `Factura ID: ${order.id}`,
        `Fecha: ${new Date(order.updatedAt).toLocaleDateString()}`,
        `Cliente: ${order.customerName}`,
        `Dispositivo: ${order.deviceType} ${order.deviceBrand} ${order.deviceModel}`,
        ``,
        `--- Desglose ---`,
        `Servicio de Reparación (${order.problemReported}): $${order.price?.toFixed(2) ?? '0.00'}`,
        ...(order.parts?.map(part => `Repuesto (${part.name}): $${part.price.toFixed(2)}`) ?? []),
        ``,
        `--- Total ---`,
        `Total: $${totalCost.toFixed(2)}`,
        `Estado del Pago: ${order.paymentStatus}`,
        order.paymentStatus === 'Pagado' && order.paymentMethod ? `Método de Pago: ${order.paymentMethod}` : null,
        `-----------------------------`,
        ``,
        `Si desea una copia en PDF, puede solicitarla respondiendo a este correo.`,
        ``,
        `Gracias por su confianza en ${settings.name}.`,
        `${settings.name}`,
        `${settings.address}`,
        `${settings.phone}`,
        `${settings.email}`,
    ].filter(line => line !== null).join('\n');

    return `mailto:${order.customerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card>
          <CardHeader>
            <CardHeader>Orden no encontrada</CardHeader>
          </CardHeader>
          <CardContent>
            <p>La orden de reparación que busca no existe.</p>
            <Button onClick={() => router.push('/dashboard')} className="mt-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver al Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isPaid = order.paymentStatus === 'Pagado';

  return (
    <div className="bg-background min-h-screen p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
            <Link href="/dashboard">
                <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Regresar al Dashboard
                </Button>
            </Link>
            <div className="flex items-center flex-wrap justify-end gap-2 sm:gap-4">
                <div className="flex items-center space-x-2">
                    <Switch
                        id="payment-status"
                        checked={isPaid}
                        onCheckedChange={handlePaymentStatusChange}
                        aria-readonly
                    />
                    <Label htmlFor="payment-status" className={cn("font-semibold", isPaid ? "text-accent" : "text-destructive")}>
                        {isPaid ? 'Pagado' : 'Pendiente'}
                    </Label>
                </div>
                {isPaid && (
                  <>
                    <Select 
                        value={order.paymentMethod} 
                        onValueChange={(value: RepairOrder['paymentMethod']) => handlePaymentDetailsChange({ paymentMethod: value })}
                    >
                        <SelectTrigger className="w-auto grow sm:grow-0 sm:w-[150px]">
                            <SelectValue placeholder="Método de pago" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Efectivo">Efectivo</SelectItem>
                            <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                            <SelectItem value="Transferencia">Transferencia</SelectItem>
                            <SelectItem value="Otro">Otro</SelectItem>
                        </SelectContent>
                    </Select>
                    {order.paymentMethod && order.paymentMethod !== 'Efectivo' && (
                      <Input
                          placeholder="Referencia"
                          value={order.paymentReference || ''}
                          onChange={(e) => handlePaymentDetailsChange({ paymentReference: e.target.value })}
                          className="w-auto grow sm:grow-0 sm:w-[150px]"
                      />
                    )}
                  </>
                )}
                <Button asChild variant="outline" size="sm">
                    <a href={getWhatsAppInvoiceHref()} target="_blank" rel="noopener noreferrer" title="Enviar por WhatsApp">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="mr-2 h-4 w-4">
                            <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232"/>
                        </svg>
                        Enviar por WhatsApp
                    </a>
                </Button>
                {order.customerEmail && (
                    <Button asChild variant="outline" size="sm">
                        <a href={getEmailHref()} title="Enviar por Correo">
                            <Mail className="mr-2 h-4 w-4" />
                            Enviar por Correo
                        </a>
                    </Button>
                )}
                <Button onClick={handleDownloadPdf} disabled={isGeneratingPdf} size="sm">
                    {isGeneratingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Descargar
                </Button>
                <Button onClick={handlePrint} variant="outline" size="sm">
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimir
                </Button>
            </div>
        </div>

        <Card id="invoice-content" className="w-full print:shadow-none print:border-none bg-card">
          <CardHeader className="bg-muted/30 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Logo logoDataUrl={settings.logoDataUrl} />
                <div>
                  <h1 className="text-xl font-bold">{settings.name}</h1>
                  <p className="text-muted-foreground -mt-1">Factura de Reparación</p>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-lg font-semibold">Factura #{order.id}</h2>
                <p className="text-sm text-muted-foreground">
                  Fecha: {new Date(order.updatedAt).toLocaleDateString()}
                </p>
                 <p className={cn("text-sm font-bold", isPaid ? "text-accent" : "text-destructive")}>
                  Estado del Pago: {isPaid ? 'Pagado' : 'Pendiente'}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="font-semibold mb-2">Cliente:</h3>
                <p className="text-muted-foreground">{order.customerName}</p>
                <p className="text-muted-foreground">{order.customerPhone}</p>
                {order.customerEmail && <p className="text-muted-foreground">{order.customerEmail}</p>}
              </div>
               <div className="md:text-right">
                <h3 className="font-semibold mb-2">Detalles de la Empresa:</h3>
                <p className="text-muted-foreground">{settings.address}</p>
                <p className="text-muted-foreground">{settings.phone}</p>
                <p className="text-muted-foreground">{settings.email}</p>
              </div>
            </div>
            
            <Separator className="my-6" />
            
             <div>
                 <h3 className="font-semibold mb-2">Detalles del Dispositivo:</h3>
                 <p className="text-muted-foreground">{order.deviceType} {order.deviceBrand} {order.deviceModel}</p>
             </div>

            <Separator className="my-6" />

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="text-left font-semibold p-2">Descripción</th>
                            <th className="text-right font-semibold p-2">Precio</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="p-2 align-top">
                                <p className="font-medium">Servicio de Reparación: {order.problemReported}</p>
                                {order.problemDetails && <p className="text-xs text-muted-foreground">{order.problemDetails}</p>}
                                {order.technicianDiagnosis && <p className="text-xs text-muted-foreground mt-1">Diagnóstico: {order.technicianDiagnosis}</p>}
                            </td>
                            <td className="text-right p-2 align-top">${order.price?.toFixed(2) ?? '0.00'}</td>
                        </tr>
                         {order.parts?.map(part => (
                            <tr key={part.id}>
                                <td className="p-2 align-top">
                                    <p className="font-medium">Repuesto: {part.name}</p>
                                </td>
                                <td className="text-right p-2 align-top">${part.price.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Separator className="my-6" />

            <div className="flex justify-end">
                <div className="w-full max-w-sm space-y-2">
                    <div className="flex justify-between font-semibold text-lg">
                        <span>Total</span>
                        <span>${totalCost.toFixed(2)}</span>
                    </div>
                    {isPaid && order.paymentMethod && (
                        <div className="flex justify-between text-sm text-muted-foreground pt-2 border-t">
                            <span>Método de Pago:</span>
                            <span>{order.paymentMethod}</span>
                        </div>
                    )}
                    {isPaid && order.paymentMethod && order.paymentMethod !== 'Efectivo' && order.paymentReference && (
                        <div className="flex justify-between text-sm text-muted-foreground">
                           <span>Referencia:</span>
                           <span className="truncate max-w-[150px]">{order.paymentReference}</span>
                       </div>
                   )}
                </div>
            </div>

             <Separator className="my-6" />

            <div className="text-center text-muted-foreground text-sm">
                <p>Las reparaciones tienen una garantía de 30 días sobre el trabajo realizado.</p>
                {settings.companyDescription && <p className="mt-2">{settings.companyDescription}</p>}
            </div>
          </CardContent>
        </Card>
      </div>
      <style jsx global>{`
        @media print {
          body {
            background-color: white;
          }
          .print\\:hidden {
            display: none;
          }
          .print\\:shadow-none {
            box-shadow: none;
          }
          .print\\:border-none {
            border: none;
          }
        }
      `}</style>
    </div>
  );
}

export default InvoicePage;
