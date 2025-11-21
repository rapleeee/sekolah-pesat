import Image from "next/image";

export function HeroGallery() {
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      
      <div className="flex flex-1 flex-col justify-end rounded-[36px] ">
        <div className="overflow-hidden ">
          <Image
            src="/image/hero_image.png"
            alt="Kegiatan siswa Pesat"
            width={640}
            height={760}
            className="h-full w-full object-cover"
            priority
          />
        </div>
      </div>
    </div>
  );
}
