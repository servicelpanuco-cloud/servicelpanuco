
'use server';
/**
 * @fileOverview Flujo de IA para generar actualizaciones de estado de reparación personalizadas para clientes.
 *
 * - generateRepairStatusUpdate - Una función que genera actualizaciones de estado de reparación.
 * - GenerateRepairStatusUpdateInput - El tipo de entrada para la función generateRepairStatusUpdate.
 * - GenerateRepairStatusUpdateOutput - El tipo de retorno para la función generateRepairStatusUpdate.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRepairStatusUpdateInputSchema = z.object({
  customerName: z.string().describe('El nombre del cliente.'),
  companyName: z.string().describe('El nombre del taller de reparaciones.'),
  deviceName: z.string().describe('El tipo de dispositivo que se está reparando (ej., celular, tableta, TV).'),
  deviceBrand: z.string().describe('La marca del dispositivo que se está reparando (ej., Samsung, Apple, LG).'),
  deviceModel: z.string().describe('El modelo del dispositivo que se está reparando (ej., Galaxy S20, iPhone 14).'),
  problemReported: z.string().describe('El problema inicial reportado por el cliente.'),
  repairStatus: z.string().describe('El estado actual de la reparación (ej., Pendiente, En Proceso, Listo para Retirar, Entregado).'),
  additionalNotes: z.string().optional().describe('Cualquier nota o detalle adicional sobre la reparación.'),
  onHoldReason: z.string().optional().describe('Si la reparación está en espera, la razón (ej., esperando repuestos).'),
});
export type GenerateRepairStatusUpdateInput = z.infer<typeof GenerateRepairStatusUpdateInputSchema>;

const GenerateRepairStatusUpdateOutputSchema = z.object({
  statusUpdate: z.string().describe('La actualización de estado personalizada para el cliente.'),
});
export type GenerateRepairStatusUpdateOutput = z.infer<typeof GenerateRepairStatusUpdateOutputSchema>;

export async function generateRepairStatusUpdate(input: GenerateRepairStatusUpdateInput): Promise<GenerateRepairStatusUpdateOutput> {
  return generateRepairStatusUpdateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRepairStatusUpdatePrompt',
  input: {schema: GenerateRepairStatusUpdateInputSchema},
  output: {schema: GenerateRepairStatusUpdateOutputSchema},
  prompt: `Eres un asistente de IA para un taller de reparaciones llamado "{{companyName}}". Tu tarea es generar actualizaciones de estado personalizadas para los clientes sobre las reparaciones de sus dispositivos electrónicos.

Tu tono debe ser profesional, amigable y tranquilizador.

Redacta una actualización de estado para el cliente, {{customerName}}, sobre la reparación de su {{deviceName}} {{deviceBrand}} {{deviceModel}}.
El problema reportado originalmente por el cliente fue: "{{problemReported}}".
El estado actual de la reparación es: "{{repairStatus}}".

{{#if additionalNotes}}
Notas adicionales del técnico: {{additionalNotes}}.
{{/if}}
{{#if onHoldReason}}
La reparación está actualmente en espera por la siguiente razón: {{onHoldReason}}.
{{/if}}

Estructura el mensaje de la siguiente manera:
1. Comienza con un saludo amigable (ej., "Hola {{customerName}},").
2. Indica claramente el estado actual de la reparación.
3. Incluye cualquier detalle o nota relevante del técnico.
4. Si el estado es "Listo para Retirar", menciona los horarios de la tienda o los siguientes pasos para la recogida.
5. Termina con un cierre cortés, como "Gracias por su paciencia," o "Estamos a su disposición para cualquier consulta.", seguido del nombre del taller, "{{companyName}}".

El mensaje final debe ser adecuado para enviarse por correo electrónico o una aplicación de mensajería como WhatsApp.
`,
});

const generateRepairStatusUpdateFlow = ai.defineFlow(
  {
    name: 'generateRepairStatusUpdateFlow',
    inputSchema: GenerateRepairStatusUpdateInputSchema,
    outputSchema: GenerateRepairStatusUpdateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
