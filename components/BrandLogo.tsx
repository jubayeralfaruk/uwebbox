import Image from 'next/image';
import { cn } from '@/lib/utils';

export const UWEBBOX_LOGO_SRC = '/assets/aistudio/uwebbox_logo_bf0c87de.png';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Renders the supplied UWebBox U-shaped emblem alongside the balanced "WebBox" wordmark.
 * Preserves the original emblem asset without creating a duplicate "U" glyph.
 */
export default function BrandLogo({
  variant = 'light',
  size = 'md',
  className,
}: BrandLogoProps) {
  const dimensions =
    size === 'sm'
      ? { box: 'w-7 h-7', img: 24, text: 'text-[17px]' }
      : size === 'lg'
        ? { box: 'w-9 h-9', img: 32, text: 'text-[22px]' }
        : { box: 'w-8 h-8', img: 28, text: 'text-[19px]' };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 select-none',
        className
      )}
    >
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-md overflow-hidden shrink-0',
          dimensions.box,
          variant === 'dark'
            ? 'bg-white/95 ring-1 ring-white/15'
            : 'bg-[#E9ECEF] ring-1 ring-[#0C335A]/12'
        )}
      >
        <Image
          src={UWEBBOX_LOGO_SRC}
          alt="U"
          width={dimensions.img}
          height={dimensions.img}
          priority={size === 'md'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain scale-[1.08]"
        />
      </span>
      <span
        className={cn(
          'font-display font-bold tracking-[-0.03em] leading-none',
          dimensions.text,
          variant === 'dark' ? 'text-white' : 'text-[#0C335A]'
        )}
      >
        WebBox
      </span>
    </span>
  );
}
