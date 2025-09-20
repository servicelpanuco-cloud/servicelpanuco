
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ArrowLeft, Save, Upload, Loader2, Image as ImageIcon, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { CompanySettings } from '@/lib/types';
import { initialCompanySettings } from '@/lib/data';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';

const settingsSchema = z.object({
  name: z.string().min(1, 'El nombre de la empresa es requerido.'),
  logoDataUrl: z.string().optional(),
  phone: z.string().min(1, 'El teléfono es requerido.'),
  email: z.string().email('Debe ser un correo electrónico válido.'),
  address: z.string().min(1, 'La dirección es requerida.'),
  companyDescription: z.string().optional(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const [settings, setSettings] = useLocalStorage<CompanySettings>('companySettings', initialCompanySettings);
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    // The defaultValues will be updated via the useEffect below
    defaultValues: initialCompanySettings,
  });
  
  // This effect synchronizes the form with the value from localStorage
  React.useEffect(() => {
    if (settings) {
      form.reset(settings);
    }
  }, [settings, form]);
  

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        toast({
          variant: 'destructive',
          title: 'Archivo muy grande',
          description: 'Por favor, seleccione una imagen de menos de 1MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        form.setValue('logoDataUrl', result, { shouldDirty: true });
        // We don't need to trigger validation here as it's optional
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    form.setValue('logoDataUrl', '', { shouldDirty: true });
  }

  const onSubmit = (values: SettingsFormValues) => {
    setIsSubmitting(true);
    // Preserve the credits from the initial settings, but update everything else from the form
    setSettings(prev => ({...prev, ...values}));
    toast({
      title: 'Ajustes Guardados',
      description: 'La información de la empresa ha sido actualizada.',
    });
    setIsSubmitting(false);
    // Reset the form's dirty state after successful submission
    form.reset(values);
  };
  
  const logoDataUrl = form.watch('logoDataUrl');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 border-b bg-background/80 backdrop-blur-sm md:px-6">
        <h1 className="text-xl font-bold font-headline">Ajustes de la Empresa</h1>
        <Link href="/dashboard">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Regresar al Dashboard
          </Button>
        </Link>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Información General</CardTitle>
                  <CardDescription>
                    Estos datos se usarán en las facturas, recibos y otras comunicaciones con el cliente.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre de la Empresa</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: Servicel" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="logoDataUrl"
                    render={() => (
                      <FormItem>
                        <FormLabel>Logo de la Empresa</FormLabel>
                        <FormControl>
                            <div className="flex items-center gap-4">
                                <div className="relative w-24 h-24 border rounded-md flex items-center justify-center bg-muted/30">
                                    {logoDataUrl ? (
                                        <Image src={logoDataUrl} alt="Logo" layout="fill" objectFit="contain" className="rounded-md"/>
                                    ) : (
                                        <ImageIcon className="w-10 h-10 text-muted-foreground" />
                                    )}
                                </div>
                                <div className="flex flex-col gap-2">
                                     <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                        <Upload className="mr-2 h-4 w-4" />
                                        Subir Logo
                                    </Button>
                                    {logoDataUrl && (
                                        <Button type="button" variant="destructive" size="sm" onClick={removeLogo}>
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Eliminar
                                        </Button>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleLogoUpload}
                                    className="hidden"
                                    accept="image/png, image/jpeg, image/gif, image/webp"
                                />
                            </div>
                        </FormControl>
                         <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Información de Contacto</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teléfono</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: 528332892730" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Correo Electrónico</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="Ej: contacto@empresa.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dirección</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Dirección completa del negocio" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Descripción de la Empresa</CardTitle>
                </CardHeader>
                <CardContent>
                   <FormField
                    control={form.control}
                    name="companyDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Texto Descriptivo</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Escriba un eslogan o descripción breve para sus clientes..." {...field} value={field.value ?? ''}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full sm:w-auto ml-auto" disabled={isSubmitting || !form.formState.isDirty}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Guardar Cambios
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}
