
'use client';

import * as React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { RepairOrder, Part } from '@/lib/types';
import { Separator } from './ui/separator';

const editFormSchema = z.object({
  customerName: z.string().min(1, 'El nombre es requerido.'),
  customerPhone: z.string().min(1, 'El teléfono es requerido.'),
  customerEmail: z.string().email({ message: "Por favor ingrese un correo válido." }).optional().or(z.literal('')),
  problemReported: z.string().min(1, 'El problema es requerido.'),
  problemDetails: z.string().optional(),
  technicianDiagnosis: z.string().optional(),
  notes: z.string().optional(),
  price: z.preprocess(
    (val) => (val === "" || val === undefined ? 0 : Number(val)),
    z.number().min(0, 'El precio debe ser un número positivo.')
  ),
  parts: z.array(z.object({
      id: z.string(),
      name: z.string().min(1, "El nombre del repuesto es requerido."),
      price: z.preprocess(
        (val) => (val === "" ? 0 : Number(val)),
        z.number().min(0, "El precio debe ser un número positivo.")
      ),
  })).optional(),
});

type EditFormValues = z.infer<typeof editFormSchema>;

interface EditRepairOrderSheetProps {
  children: React.ReactNode;
  order: RepairOrder;
  onUpdateOrder: (order: RepairOrder) => void;
}

export function EditRepairOrderSheet({ children, order, onUpdateOrder }: EditRepairOrderSheetProps) {
  const [open, setOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      problemReported: order.problemReported,
      problemDetails: order.problemDetails,
      technicianDiagnosis: order.technicianDiagnosis,
      notes: order.notes,
      price: order.price ?? 0,
      parts: order.parts ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "parts",
  });
  
  const watchParts = form.watch("parts");
  const watchPrice = form.watch("price");

  const totalCost = React.useMemo(() => {
    const partsTotal = watchParts?.reduce((sum, part) => sum + (Number(part.price) || 0), 0) ?? 0;
    return (Number(watchPrice) || 0) + partsTotal;
  }, [watchParts, watchPrice]);

  async function onSubmit(values: EditFormValues) {
    setIsSubmitting(true);

    const updatedOrder: RepairOrder = {
      ...order,
      ...values,
      price: values.price,
      parts: values.parts,
      updatedAt: new Date().toISOString(),
    };

    onUpdateOrder(updatedOrder);
    
    await new Promise((resolve) => setTimeout(resolve, 300));
    setIsSubmitting(false);
    setOpen(false);
    toast({
      title: 'Orden Actualizada',
      description: `La orden #${order.id} para ${values.customerName} ha sido guardada.`,
    });
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="sm:max-w-2xl w-full flex flex-col">
        <SheetHeader>
          <SheetTitle className="font-headline">Editar Orden de Reparación #{order.id}</SheetTitle>
          <SheetDescription>
            Modifique los detalles de la orden y agregue repuestos o costos adicionales.
          </SheetDescription>
        </SheetHeader>
        <div className="overflow-y-auto flex-1 -mx-6 px-6">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4 pb-6">
                    <div>
                        <h3 className="text-lg font-medium mb-2">Información del Cliente</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="customerName" render={({ field }) => (<FormItem><FormLabel>Nombre</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={form.control} name="customerPhone" render={({ field }) => (<FormItem><FormLabel>Teléfono</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={form.control} name="customerEmail" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>Correo Electrónico</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        </div>
                    </div>

                    <Separator />
                    
                    <div>
                        <h3 className="text-lg font-medium mb-2">Detalles de la Reparación</h3>
                        <div className="space-y-4">
                            <FormField control={form.control} name="problemReported" render={({ field }) => (<FormItem><FormLabel>Problema Reportado</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={form.control} name="problemDetails" render={({ field }) => (<FormItem><FormLabel>Detalles del Problema (reportado por cliente)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={form.control} name="technicianDiagnosis" render={({ field }) => (<FormItem><FormLabel>Diagnóstico del Técnico</FormLabel><FormControl><Textarea {...field} placeholder="Diagnóstico técnico para la factura y notificaciones..." /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormLabel>Notas Internas</FormLabel><FormControl><Textarea {...field} placeholder="Notas visibles solo para el personal..."/></FormControl><FormMessage /></FormItem>)} />
                        </div>
                    </div>
                    
                    <Separator />

                    <div>
                      <h3 className="text-lg font-medium mb-2">Costos</h3>
                      <div className="space-y-4">
                        <FormField control={form.control} name="price" render={({ field }) => (<FormItem><FormLabel>Costo del Servicio/Mano de Obra ($)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        
                        <div>
                          <FormLabel>Repuestos y Cargos Adicionales</FormLabel>
                          <div className="mt-2 space-y-3">
                            {fields.map((field, index) => (
                              <div key={field.id} className="flex items-start gap-2">
                                <FormField control={form.control} name={`parts.${index}.name`} render={({ field }) => (<FormItem className="flex-1"><FormControl><Input placeholder="Nombre del repuesto" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name={`parts.${index}.price`} render={({ field }) => (<FormItem className="w-32"><FormControl><Input type="number" step="0.01" placeholder="Precio" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="mt-1"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                              </div>
                            ))}
                          </div>
                          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => append({ id: `part-${Date.now()}`, name: '', price: 0 })}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Agregar Repuesto
                          </Button>
                        </div>

                        <div className="text-right font-bold text-lg">
                            Total: ${totalCost.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Guardar Cambios
                    </Button>
                </form>
            </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
