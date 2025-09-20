
'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import * as React from 'react';

interface LogoProps {
  logoDataUrl?: string | null;
  className?: string;
}

export default function Logo({ logoDataUrl, className }: LogoProps) {
  const hasLogo = logoDataUrl && logoDataUrl.startsWith('data:image');

  return (
    <div className={cn("relative w-[120px] h-[35px]", className)}>
       {hasLogo ? (
            <Image
                src={logoDataUrl}
                alt="Logo de la empresa"
                fill
                className={cn('object-contain', className)}
                priority
            />
        ) : (
            <div className="flex items-center justify-center h-full w-full bg-muted rounded-md">
                <span className="text-sm text-muted-foreground">Logo</span>
            </div>
        )}
    </div>
  );
}
