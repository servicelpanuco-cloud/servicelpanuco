
'use client';

import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "@/components/theme-provider";
import WhatsAppButton from '@/components/whatsapp-button';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { CompanySettings } from '@/lib/types';
import { initialCompanySettings } from '@/lib/data';
import React, { useEffect, useState } from 'react';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings] = useLocalStorage<CompanySettings>('companySettings', initialCompanySettings);
  const [credits, setCredits] = useState(initialCompanySettings.credits);

  useEffect(() => {
    // Ensure this runs only on the client
    if (typeof window !== 'undefined' && settings) {
      document.title = settings.name;
      // This will set the credits from localStorage if available, otherwise use initial settings
      const storedCredits = settings.credits;
      setCredits(storedCredits ?? initialCompanySettings.credits);
    }
  }, [settings]);


  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <div className="flex flex-col min-h-screen">
              <main className="flex-1">{children}</main>
               <footer className="p-4 text-center text-xs text-muted-foreground">
                    <p>{credits}</p>
                </footer>
            </div>
            <WhatsAppButton />
            <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
