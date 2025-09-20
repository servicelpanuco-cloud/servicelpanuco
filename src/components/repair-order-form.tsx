
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { initialDeviceData } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { RepairOrder } from '@/lib/types';
import { useLocalStorage } from '@/hooks/use-local-storage';

const formSchema = z.object({
  customerPhone: z.string().min(1, 'El teléfono es requerido.'),
  customerName: z.string().min(1, 'El nombre es requerido.'),
  customerEmail: z.string().email({ message: "Por favor ingrese un correo válido." }).optional().or(z.literal('')),
  deviceType: z.string().min(1, 'Seleccione un tipo de dispositivo.'),
  deviceBrand: z.string().min(1, 'Seleccione una marca.'),
  deviceModel: z.string().min(1, 'Seleccione un modelo.'),
  problemReported: z.string().min(1, 'Seleccione un problema.'),
  problemDetails: z.string().optional(),
  notes: z.string().optional(),
  price: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : Number(val)),
    z.number().optional()
  ),
});

type RepairOrderFormValues = z.infer<typeof formSchema>;

interface RepairOrderFormProps {
    onFormSubmit: (order: Omit<RepairOrder, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
    orders: RepairOrder[];
}

export default function RepairOrderForm({ onFormSubmit, orders }: RepairOrderFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const [deviceData] = useLocalStorage('deviceData', initialDeviceData);


  const form = useForm<RepairOrderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerPhone: '',
      customerName: '',
      customerEmail: '',
      deviceType: '',
      deviceBrand: '',
      deviceModel: '',
      problemReported: '',
      problemDetails: '',
      notes: '',
      price: undefined,
    },
  });

  const watchDeviceType = form.watch('deviceType');
  const watchDeviceBrand = form.watch('deviceBrand');
  const watchDeviceModel = form.watch('deviceModel');
  const watchProblem = form.watch('problemReported');

  React.useEffect(() => {
    form.resetField('deviceBrand', { defaultValue: '' });
    form.resetField('deviceModel', { defaultValue: '' });
    form.resetField('problemReported', { defaultValue: '' });
  }, [watchDeviceType, form]);

  React.useEffect(() => {
    form.resetField('deviceModel', { defaultValue: '' });
    form.resetField('problemReported', { defaultValue: '' });
  }, [watchDeviceBrand, form]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const phone = e.target.value;
    form.setValue('customerPhone', phone);

    const existingOrder = [...orders].reverse().find((o) => o.customerPhone === phone);
    
    if (existingOrder) {
      form.setValue('customerName', existingOrder.customerName);
      form.setValue('customerEmail', existingOrder.customerEmail || '');
      toast({
        title: "Cliente Existente Encontrado",
        description: `Se han cargado los datos para ${existingOrder.customerName}. Puede continuar con la nueva orden.`,
      });
    } else {
      // Clear fields if no customer is found to avoid using old data
      form.setValue('customerName', '');
      form.setValue('customerEmail', '');
    }
  };

  async function onSubmit(values: RepairOrderFormValues) {
    setIsSubmitting(true);
    
    await new Promise((resolve) => setTimeout(resolve, 500));
    onFormSubmit(values);
    setIsSubmitting(false);
    toast({
      title: 'Orden Creada',
      description: `Se ha creado el ticket para ${values.customerName}.`,
    });
    form.reset();
  }

  const deviceTypes = React.useMemo(() => Object.keys(deviceData), [deviceData]);

  const brands = React.useMemo(() => {
    if (watchDeviceType && deviceData[watchDeviceType]) {
      return Object.keys(deviceData[watchDeviceType]);
    }
    return [];
  }, [watchDeviceType, deviceData]);

  const models = React.useMemo(() => {
    if (watchDeviceType && watchDeviceBrand && deviceData[watchDeviceType] && deviceData[watchDeviceType][watchDeviceBrand]) {
      return Object.keys(deviceData[watchDeviceType][watchDeviceBrand]);
    }
    return [];
  }, [watchDeviceType, watchDeviceBrand, deviceData]);

  const problems = React.useMemo(() => {
    if (watchDeviceType && watchDeviceBrand && watchDeviceModel && deviceData[watchDeviceType] && deviceData[watchDeviceType][watchDeviceBrand] && deviceData[watchDeviceType][watchDeviceBrand][watchDeviceModel]) {
      return deviceData[watchDeviceType][watchDeviceBrand][watchDeviceModel];
    }
    return [];
  }, [watchDeviceType, watchDeviceBrand, watchDeviceModel, deviceData]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-6 pt-4 pb-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="customerPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono del Cliente</FormLabel>
                <FormControl>
                  <Input placeholder="Ej: 555-1234" {...field} onChange={handlePhoneChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="customerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del Cliente</FormLabel>
                <FormControl>
                  <Input placeholder="Ej: Juan Pérez" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="customerEmail"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Correo Electrónico (Opcional)</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="Ej: juan.perez@example.com" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <FormField
            control={form.control}
            name="deviceType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Dispositivo</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {deviceTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="deviceBrand"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Marca</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={!watchDeviceType}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="deviceModel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Modelo</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={!watchDeviceBrand}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {models.map((model) => (
                      <SelectItem key={model} value={model}>{model}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="problemReported"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Problema Reportado</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={!watchDeviceModel}>
                <FormControl>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  {problems.map((problem) => (
                    <SelectItem key={problem} value={problem}>{problem}</SelectItem>
                  ))}
                  {problems.includes("Otro...") && <div />}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {watchProblem === 'Otro...' && (
          <FormField
            control={form.control}
            name="problemDetails"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Detalles del Problema</FormLabel>
                <FormControl>
                  <Textarea placeholder="Describa el problema del dispositivo..." {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        
        <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Precio Estimado ($)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Ej: 150" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas Adicionales</FormLabel>
              <FormControl>
                <Textarea placeholder="Notas internas, estado del dispositivo al recibirlo, etc." {...field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Crear Orden de Reparación
        </Button>
      </form>
    </Form>
  );
}
