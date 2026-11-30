
import Image from 'next/image';

export function PandaTabLogo({ className = 'brand-logo' }: { className?: string }) {
  return (
    <Image
      src="/pandatab-logo.svg"
      alt="PandaTab"
      className={className}
      width={142}
      height={36}
    />
  );
}