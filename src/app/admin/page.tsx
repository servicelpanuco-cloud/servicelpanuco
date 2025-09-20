
'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, PlusCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { initialDeviceData, initialProblemCategories } from '@/lib/data';
import { DeviceData, ProblemCategoryData } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';


export default function AdminPage() {
  const [deviceData, setDeviceData] = useLocalStorage<DeviceData>('deviceData', initialDeviceData);
  const [problemCategories, setProblemCategories] = useLocalStorage<ProblemCategoryData>('problemCategories', initialProblemCategories);
  const { toast } = useToast();

  const handleAddItem = (path: (string | number)[], newItem: string) => {
    if (!newItem.trim()) {
        toast({ variant: 'destructive', title: 'Error', description: 'El nombre no puede estar vacío.' });
        return;
    }

    setDeviceData(prevData => {
        const newData = JSON.parse(JSON.stringify(prevData));
        let currentLevel = newData;

        for (let i = 0; i < path.length; i++) {
            currentLevel = currentLevel[path[i]];
        }
        
        if(Array.isArray(currentLevel)) { // Adding a problem
            if (currentLevel.includes(newItem)) {
                toast({ variant: 'destructive', title: 'Error', description: 'Este problema ya existe.' });
                return prevData;
            }
            // Move "Otro..." to the end
            const otroIndex = currentLevel.indexOf('Otro...');
            if (otroIndex > -1) {
                currentLevel.splice(otroIndex, 0, newItem);
            } else {
                currentLevel.push(newItem);
            }
        } else { // Adding type, brand, or model
             if (currentLevel[newItem]) {
                toast({ variant: 'destructive', title: 'Error', description: 'Este elemento ya existe en este nivel.' });
                return prevData;
            }
            const isAddingModel = path.length === 2;
            currentLevel[newItem] = isAddingModel ? ["Otro..."] : {};
        }

        toast({ title: 'Éxito', description: `"${newItem}" ha sido agregado.` });
        return newData;
    });
  };

  const handleDeleteItem = (path: (string | number)[]) => {
    setDeviceData(prevData => {
        const newData = JSON.parse(JSON.stringify(prevData));
        let parentLevel = newData;
        
        for (let i = 0; i < path.length - 1; i++) {
            parentLevel = parentLevel[path[i]];
        }
        
        const itemToDelete = path[path.length - 1];
        const itemName = Array.isArray(parentLevel) ? parentLevel[itemToDelete as number] : itemToDelete;

        if (Array.isArray(parentLevel)) {
            parentLevel.splice(itemToDelete as number, 1);
        } else {
            delete parentLevel[itemToDelete];
        }

        toast({ title: 'Eliminado', description: `"${itemName}" ha sido eliminado.` });
        return newData;
    });
  };

  const AddItemForm = ({ path, itemType }: { path: (string | number)[]; itemType: string }) => {
    const [newItem, setNewItem] = React.useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleAddItem(path, newItem);
      setNewItem('');
    };

    return (
       <div className="pt-2">
        <h4 className="font-semibold mb-2 text-sm">{itemType}</h4>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Input 
            value={newItem}
            onChange={e => setNewItem(e.target.value)}
            placeholder={`Nombre de ${itemType.toLowerCase().replace('nueva ','').replace('nuevo ','')}...`}
            className="h-9"
          />
          <Button type="submit" size="sm" className="w-full sm:w-auto shrink-0">
            <PlusCircle className="mr-2 h-4 w-4" /> Agregar
          </Button>
        </form>
      </div>
    );
  };
  
  // Handlers for problem categories
  const handleAddCategory = (newCategory: string) => {
    if (!newCategory.trim()) {
        toast({ variant: 'destructive', title: 'Error', description: 'El nombre de la categoría no puede estar vacío.' });
        return;
    }
    setProblemCategories(prev => {
        const capitalizedCategory = newCategory.charAt(0).toUpperCase() + newCategory.slice(1);
        if (prev[capitalizedCategory]) {
            toast({ variant: 'destructive', title: 'Error', description: 'Esa categoría ya existe.' });
            return prev;
        }
        const newData = { ...prev, [capitalizedCategory]: ["Otro..."] };
        toast({ title: 'Éxito', description: `Categoría "${capitalizedCategory}" agregada.` });
        return newData;
    });
  };

  const handleDeleteCategory = (category: string) => {
    setProblemCategories(prev => {
        const newData = { ...prev };
        delete newData[category];
        toast({ title: 'Eliminado', description: `Categoría "${category}" eliminada.` });
        return newData;
    });
  };

  const handleAddProblemToCategory = (category: string, newProblem: string) => {
     if (!newProblem.trim()) {
        toast({ variant: 'destructive', title: 'Error', description: 'El nombre del problema no puede estar vacío.' });
        return;
    }
    setProblemCategories(prev => {
        const categoryProblems = prev[category];
        if (categoryProblems.includes(newProblem)) {
            toast({ variant: 'destructive', title: 'Error', description: 'Este problema ya existe en esta categoría.' });
            return prev;
        }
        const newData = JSON.parse(JSON.stringify(prev));
        const otroIndex = newData[category].indexOf('Otro...');
        if (otroIndex > -1) {
            newData[category].splice(otroIndex, 0, newProblem);
        } else {
            newData[category].push(newProblem);
        }
        toast({ title: 'Éxito', description: `Problema "${newProblem}" agregado a "${category}".` });
        return newData;
    });
  };

  const handleDeleteProblemFromCategory = (category: string, problemIndex: number) => {
    setProblemCategories(prev => {
        const problemName = prev[category][problemIndex];
        const newData = JSON.parse(JSON.stringify(prev));
        newData[category].splice(problemIndex, 1);
        toast({ title: 'Eliminado', description: `Problema "${problemName}" eliminado de "${category}".` });
        return newData;
    });
  };

  const AddCategoryForm = () => {
    const [newCategory, setNewCategory] = React.useState('');
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleAddCategory(newCategory);
      setNewCategory('');
    };
    return (
       <div className="pt-2">
        <h4 className="font-semibold mb-2 text-sm">Nueva Categoría de Problema</h4>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Input 
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
            placeholder="Nombre de la categoría..."
            className="h-9"
          />
          <Button type="submit" size="sm" className="w-full sm:w-auto shrink-0">
            <PlusCircle className="mr-2 h-4 w-4" /> Agregar Categoría
          </Button>
        </form>
      </div>
    );
  };
  
  const AddProblemToCategoryForm = ({ category }: { category: string }) => {
    const [newProblem, setNewProblem] = React.useState('');
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleAddProblemToCategory(category, newProblem);
      setNewProblem('');
    };
    return (
       <div className="pt-2">
        <h4 className="font-semibold mb-2 text-sm">Nuevo Problema</h4>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Input 
            value={newProblem}
            onChange={e => setNewProblem(e.target.value)}
            placeholder="Nombre del problema..."
            className="h-9"
          />
          <Button type="submit" size="sm" className="w-full sm:w-auto shrink-0">
            <PlusCircle className="mr-2 h-4 w-4" /> Agregar Problema
          </Button>
        </form>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
       <header className="sticky top-0 z-10 flex items-center h-16 px-4 border-b bg-background/80 backdrop-blur-sm md:px-6">
        <Link href="/dashboard">
            <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Regresar al Dashboard
            </Button>
        </Link>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Administrar Dispositivos y Problemas por Modelo</CardTitle>
                    <CardDescription>
                        Agregue o elimine tipos, marcas, modelos y problemas comunes para agilizar el registro de órdenes.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    
                    <Accordion type="multiple" className="w-full">
                      {Object.keys(deviceData).map(type => (
                        <AccordionItem value={type} key={type}>
                          <AccordionTrigger className="text-lg font-semibold capitalize">{type}</AccordionTrigger>
                          <AccordionContent className="pl-4 space-y-4">
                             <div className="flex justify-end -mt-2">
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteItem([type])}><Trash2 className="w-4 h-4 text-destructive"/></Button>
                            </div>
                            
                            <AddItemForm path={[type]} itemType="Nueva Marca" />
                            <Separator className="my-4" />

                            {Object.keys(deviceData[type]).map(brand => (
                               <Accordion type="multiple" className="w-full" key={brand}>
                                <AccordionItem value={brand}>
                                    <AccordionTrigger className="capitalize">{brand}</AccordionTrigger>
                                    <AccordionContent className="pl-4 space-y-4">
                                        <div className="flex justify-end -mt-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteItem([type, brand])}><Trash2 className="w-4 h-4 text-destructive"/></Button>
                                        </div>
                                        
                                        <AddItemForm path={[type, brand]} itemType="Nuevo Modelo" />
                                        <Separator className="my-4" />
                                        
                                        {Object.keys(deviceData[type][brand]).map(model => (
                                             <Accordion type="multiple" className="w-full" key={model}>
                                                <AccordionItem value={model}>
                                                    <AccordionTrigger className="text-sm capitalize">{model}</AccordionTrigger>
                                                    <AccordionContent className="pl-4">
                                                        <div className="flex justify-end -mt-2">
                                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteItem([type, brand, model])}><Trash2 className="w-4 h-4 text-destructive"/></Button>
                                                        </div>

                                                        <AddItemForm path={[type, brand, model]} itemType="Nuevo Problema" />

                                                        <ul className="space-y-1 list-disc list-inside mt-4 border-t pt-4">
                                                        {deviceData[type][brand][model].map((problem, index) => (
                                                            <li key={problem} className="flex items-center justify-between">
                                                                <span>{problem}</span>
                                                                {problem !== "Otro..." && <Button variant="ghost" size="icon" onClick={() => handleDeleteItem([type, brand, model, index])}><Trash2 className="w-4 h-4 text-destructive"/></Button>}
                                                            </li>
                                                        ))}
                                                        </ul>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            </Accordion>
                                        ))}
                                    </AccordionContent>
                                </AccordionItem>
                               </Accordion>
                            ))}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                    <div className="mt-6 border-t pt-6">
                        <AddItemForm path={[]} itemType="Nuevo Tipo de Dispositivo" />
                    </div>

                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Administrar Categorías de Problemas Generales</CardTitle>
                    <CardDescription>
                        Gestione una lista general de problemas agrupados por categoría.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Accordion type="multiple" className="w-full">
                      {Object.keys(problemCategories).map(category => (
                        <AccordionItem value={category} key={category}>
                          <AccordionTrigger className="text-lg font-semibold capitalize">{category}</AccordionTrigger>
                          <AccordionContent className="pl-4 space-y-4">
                             <div className="flex justify-end -mt-2">
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteCategory(category)}><Trash2 className="w-4 h-4 text-destructive"/></Button>
                            </div>
                            
                            <AddProblemToCategoryForm category={category} />

                            <ul className="space-y-1 list-disc list-inside mt-4 border-t pt-4">
                            {problemCategories[category].map((problem, index) => (
                                <li key={problem} className="flex items-center justify-between">
                                    <span>{problem}</span>
                                    {problem !== "Otro..." && <Button variant="ghost" size="icon" onClick={() => handleDeleteProblemFromCategory(category, index)}><Trash2 className="w-4 h-4 text-destructive"/></Button>}
                                </li>
                            ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                    <div className="mt-6 border-t pt-6">
                        <AddCategoryForm />
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
