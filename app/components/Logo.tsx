import Image from "next/image";

export function Logo() {
  return (
    <div className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-neutral-900">
      <Image
        src="/image/logo_pesat.png"
        alt="Logo Sekolah Pesat"
        width={80}
        height={80}
        className="h-20 w-20 object-contain"
        priority
      />
      <div className="flex flex-col leading-none">
        <span className="text-xs font-bold text-neutral-900">SEKOLAH</span>
        <span className="text-base font-black text-neutral-900">PESAT</span>
      </div>
    </div>
  );
}
