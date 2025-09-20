
'use client';

import { useState, useEffect, useCallback } from 'react';
import { type RepairOrder, type RepairStatus, type CompanySettings } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { generateRepairStatusUpdate } from '@/ai/flows/generate-repair-status-update';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Copy, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader } from './ui/card';
import StatusBadge from './status-badge';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { initialCompanySettings } from '@/lib/data';

const statusOptions: RepairStatus[] = [
  'Pendiente',
  'En Proceso',
  'Esperando Pieza',
  'Listo para Retirar',
  'Entregado',
  'Cancelado',
];

export default function StatusUpdateGenerator({
  order,
  onStatusUpdate,
}: {
  order: RepairOrder;
  onStatusUpdate: (orderId: string, newStatus: RepairStatus) => void;
}) {
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [settings] = useLocalStorage<CompanySettings>('companySettings', initialCompanySettings);


  const {
    id: orderId,
    customerName,
    deviceType,
    deviceBrand,
    deviceModel,
    problemReported,
    status,
    technicianDiagnosis,
  } = order;

  const generateMessage = useCallback(async (newStatus: RepairStatus) => {
    setIsLoading(true);
    setGeneratedMessage('');
    try {
      const result = await generateRepairStatusUpdate({
        customerName,
        companyName: settings.name,
        deviceName: deviceType,
        deviceBrand,
        deviceModel,
        problemReported,
        repairStatus: newStatus,
        additionalNotes: technicianDiagnosis,
        onHoldReason: newStatus === 'Esperando Pieza' ? 'Esperando la llegada de repuestos' : undefined,
      });
      setGeneratedMessage(result.statusUpdate);
    } catch (error: any) {
      console.error('Error generating status update:', error);
       if (error.message && (error.message.includes('429') || error.message.includes('quota'))) {
         toast({
            variant: 'destructive',
            title: 'Límite de Cuota Excedido',
            description: 'Ha superado el límite de solicitudes gratuitas a la API de IA. Por favor, inténtelo más tarde.',
            duration: 5000,
        });
      } else {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'No se pudo generar la actualización de estado.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [customerName, deviceType, deviceBrand, deviceModel, problemReported, technicianDiagnosis, toast, settings.name]);

  useEffect(() => {
    // Generate a message only when the component focuses on a new order,
    // or when the status or diagnosis (key inputs for the message) change.
    // This prevents re-generating on every minor order update (e.g., price change).
    if (settings.name) {
        generateMessage(status);
    }
  }, [orderId, status, technicianDiagnosis, generateMessage, settings.name]);

  const handleStatusChange = (newStatus: RepairStatus) => {
    // We call onStatusUpdate which will trigger a re-render with a new 'status' prop.
    // The useEffect hook will then call generateMessage with the new status.
    onStatusUpdate(order.id, newStatus);
  };
  
  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(generatedMessage);
    toast({
      title: '¡Copiado!',
      description: 'El mensaje ha sido copiado al portapapeles.',
    });
  };

  const getWhatsAppHref = () => {
    if (!order.customerPhone) return '';
    const cleanPhone = order.customerPhone.replace(/\D/g, '');
    const phoneWithCountryCode = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;
    return `https://wa.me/${phoneWithCountryCode}?text=${encodeURIComponent(generatedMessage)}`;
  };

  return (
    <Card className="bg-background">
      <CardHeader className="flex flex-row items-center justify-between p-4 space-y-0">
          <p className="font-semibold">Actualizar Estado</p>
          <StatusBadge status={status} />
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-4">
        <Select onValueChange={(value: RepairStatus) => handleStatusChange(value)} value={status}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar nuevo estado" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative">
          <Textarea
            placeholder={isLoading ? 'Generando mensaje...' : 'El mensaje de notificación al cliente aparecerá aquí.'}
            value={generatedMessage}
            readOnly
            rows={5}
            className="pr-20"
          />
          {isLoading && <Loader2 className="absolute top-1/2 left-1/2 w-6 h-6 -translate-x-1/2 -translate-y-1/2 animate-spin text-muted-foreground" />}
          {generatedMessage && !isLoading && (
            <div className="absolute top-2 right-2 flex items-center gap-1">
              {order.customerPhone && (
                <Button asChild variant="ghost" size="icon" className="text-muted-foreground" title="Enviar por WhatsApp">
                  <a
                    href={getWhatsAppHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232"/>
                    </svg>
                  </a>
                </Button>
              )}
              {order.customerEmail && (
                <Button asChild variant="ghost" size="icon" className="text-muted-foreground" title="Enviar por correo">
                  <a
                    href={`mailto:${order.customerEmail}?subject=${encodeURIComponent(
                      `Actualización sobre su orden de reparación #${order.id}`
                    )}&body=${encodeURIComponent(generatedMessage)}`}
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </Button>
              )}
              <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={handleCopyToClipboard} title="Copiar mensaje">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
