
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '@/components/logo';
import { motion } from 'framer-motion';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { CompanySettings } from '@/lib/types';
import { initialCompanySettings } from '@/lib/data';

export default function SplashPage() {
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);
  const [settings] = useLocalStorage<CompanySettings>('companySettings', initialCompanySettings);


  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
    }, 3000); // Wait 3 seconds

    const redirectTimer = setTimeout(() => {
      router.push('/dashboard');
    }, 4000); // Redirect after 4 seconds (allowing for exit animation)

    return () => {
      clearTimeout(timer);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: [0.6, -0.05, 0.01, 0.99],
        staggerChildren: 0.2,
      },
    },
    exit: {
      opacity: 0,
      y: -50,
      transition: {
        duration: 1,
        ease: 'easeInOut',
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4 overflow-hidden"
      style={{ perspective: '1000px' }}
      variants={containerVariants}
      initial="hidden"
      animate={isExiting ? 'exit' : 'visible'}
    >
      <motion.div
        variants={itemVariants}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative"
      >
        <Logo logoDataUrl={settings.logoDataUrl} className="w-64 h-auto drop-shadow-2xl" />
        <motion.div
          className="absolute inset-0 bg-black opacity-20 blur-xl"
          style={{ transform: 'translateZ(-50px)' }}
        />
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="mt-8 text-foreground"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <h2
          className="text-xl md:text-2xl font-semibold tracking-wider font-headline"
          style={{ textShadow: '0px 2px 10px hsla(var(--foreground), 0.1)' }}
        >
          {settings.name}
        </h2>
        <p className="text-md md:text-lg text-muted-foreground mt-2 font-body">
          Iniciando sistema de gestión...
        </p>
      </motion.div>

      <motion.div
        className="absolute bottom-6 text-xs text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 1, duration: 1 } }}
      >
        <p>CREADA POR: CONCEPTOS AI MX 2025 +52-833-289-2730.</p>
      </motion.div>
    </motion.div>
  );
}
