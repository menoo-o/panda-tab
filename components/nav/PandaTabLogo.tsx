import Image from "next/image";

export function PandaTabLogo({ className = "pt-logo" }: { className?: string }) {
  return (
    <Image
      src="/pandatab-logo.svg"
      alt="PandaTab"
      className={className}
      width={148}
      height={38}
    />
  );
}