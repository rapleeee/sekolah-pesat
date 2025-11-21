export type SchoolLevel = "SD" | "SMP" | "SMA" | "SMK";

export type SchoolOption = {
  id: string;
  name: string;
  city: string;
  level: SchoolLevel;
};

// Kurasi manual sekolah populer di wilayah Jabodetabek sebagai seed awal PPDB.
export const jabodetabekSchools: SchoolOption[] = [
  { id: "sdn-menteng01", name: "SDN Menteng 01", city: "Jakarta Pusat", level: "SD" },
  { id: "sd-alazhar-kemang", name: "SD Islam Al Azhar Kemang", city: "Jakarta Selatan", level: "SD" },
  { id: "sdn-rawa-betok", name: "SDN Rawa Bunga 05", city: "Jakarta Timur", level: "SD" },
  { id: "sd-it-alghazaly", name: "SDIT Al-Ghazaly", city: "Bogor", level: "SD" },
  { id: "sdn-ciputat01", name: "SDN Ciputat 01", city: "Tangerang Selatan", level: "SD" },
  { id: "sdn-harapanbudi", name: "SD Harapan Budi", city: "Bekasi", level: "SD" },
  { id: "sdit-alfath", name: "SDIT Al-Fath", city: "Depok", level: "SD" },
  { id: "sdn-ciledug07", name: "SDN Ciledug 07", city: "Tangerang", level: "SD" },
  { id: "smpn1-jakarta", name: "SMP Negeri 1 Jakarta", city: "Jakarta Pusat", level: "SMP" },
  { id: "smpn115-jakarta", name: "SMP Negeri 115 Jakarta", city: "Jakarta Selatan", level: "SMP" },
  { id: "smpn5-depok", name: "SMP Negeri 5 Depok", city: "Depok", level: "SMP" },
  { id: "smp-alazhar-rawamangun", name: "SMP Islam Al Azhar Rawamangun", city: "Jakarta Timur", level: "SMP" },
  { id: "smp-labschool", name: "SMP Labschool Kebayoran", city: "Jakarta Selatan", level: "SMP" },
  { id: "smpn4-bekasi", name: "SMP Negeri 4 Bekasi", city: "Bekasi", level: "SMP" },
  { id: "smpn1-bsd", name: "SMP Negeri 1 BSD", city: "Tangerang Selatan", level: "SMP" },
  { id: "smpn6-bogor", name: "SMP Negeri 6 Bogor", city: "Bogor", level: "SMP" },
  { id: "sma8-jakarta", name: "SMA Negeri 8 Jakarta", city: "Jakarta Selatan", level: "SMA" },
  { id: "sma70-jakarta", name: "SMA Negeri 70 Jakarta", city: "Jakarta Selatan", level: "SMA" },
  { id: "smak-penabur-kelapa-gading", name: "SMAK PENABUR Kelapa Gading", city: "Jakarta Utara", level: "SMA" },
  { id: "sma35-jakarta", name: "SMA Negeri 35 Jakarta", city: "Jakarta Pusat", level: "SMA" },
  { id: "sma-labschool", name: "SMA Labschool Rawamangun", city: "Jakarta Timur", level: "SMA" },
  { id: "sma79-jakarta", name: "SMA Negeri 79 Jakarta", city: "Jakarta Selatan", level: "SMA" },
  { id: "sma2-tangsel", name: "SMA Negeri 2 Tangerang Selatan", city: "Tangerang Selatan", level: "SMA" },
  { id: "sma1-bsd", name: "SMA Negeri 1 BSD", city: "Tangerang Selatan", level: "SMA" },
  { id: "smk5-jakarta", name: "SMK Negeri 5 Jakarta", city: "Jakarta Pusat", level: "SMK" },
  { id: "smk26-jakarta", name: "SMK Negeri 26 Jakarta", city: "Jakarta Barat", level: "SMK" },
  { id: "smk6-tangsel", name: "SMK Negeri 6 Tangerang Selatan", city: "Tangerang Selatan", level: "SMK" },
  { id: "smkpn-2-bogor", name: "SMK-SMAK Bogor", city: "Bogor", level: "SMK" },
  { id: "smk3-depok", name: "SMK Negeri 3 Depok", city: "Depok", level: "SMK" },
  { id: "smk2-bekasi", name: "SMK Negeri 2 Bekasi", city: "Bekasi", level: "SMK" },
  { id: "smk-penabur-gading", name: "SMK Kristen PENABUR Kelapa Gading", city: "Jakarta Utara", level: "SMK" },
  { id: "smk1-tangsel", name: "SMK Negeri 1 Tangerang Selatan", city: "Tangerang Selatan", level: "SMK" },
  { id: "smpn1-tangsel", name: "SMP Negeri 1 Tangerang Selatan", city: "Tangerang Selatan", level: "SMP" },
  { id: "smpn2-bekasi", name: "SMP Negeri 2 Bekasi", city: "Bekasi", level: "SMP" },
  { id: "sma2-depok", name: "SMA Negeri 2 Depok", city: "Depok", level: "SMA" },
  { id: "sma5-bekasi", name: "SMA Negeri 5 Bekasi", city: "Bekasi", level: "SMA" },
  { id: "smk1-bekasi", name: "SMK Negeri 1 Bekasi", city: "Bekasi", level: "SMK" },
  { id: "smk1-tangerang", name: "SMK Negeri 1 Tangerang", city: "Tangerang", level: "SMK" },
  { id: "smpn1-bogor", name: "SMP Negeri 1 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "sma1-bogor", name: "SMA Negeri 1 Kota Bogor", city: "Bogor", level: "SMA" },
  { id: "sma2-bogor", name: "SMA Negeri 2 Kota Bogor", city: "Bogor", level: "SMA" },
  { id: "smk2-bogor", name: "SMK Negeri 2 Bogor", city: "Bogor", level: "SMK" },
  { id: "smpn2-bogor", name: "SMP Negeri 2 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "smpn3-bogor", name: "SMP Negeri 3 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "smpn4-bogor", name: "SMP Negeri 4 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "smpn5-bogor", name: "SMP Negeri 5 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "smpn7-bogor", name: "SMP Negeri 7 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "smpn8-bogor", name: "SMP Negeri 8 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "smpn9-bogor", name: "SMP Negeri 9 Kota Bogor", city: "Bogor", level: "SMP" },
  { id: "sma3-bogor", name: "SMA Negeri 3 Kota Bogor", city: "Bogor", level: "SMA" },
  { id: "sma4-bogor", name: "SMA Negeri 4 Kota Bogor", city: "Bogor", level: "SMA" },
  { id: "sma5-bogor", name: "SMA Negeri 5 Kota Bogor", city: "Bogor", level: "SMA" },
  { id: "smk3-bogor", name: "SMK Negeri 3 Bogor", city: "Bogor", level: "SMK" },
  { id: "smk4-bogor", name: "SMK Negeri 4 Bogor", city: "Bogor", level: "SMK" },
  { id: "smpn3-bekasi", name: "SMP Negeri 3 Bekasi", city: "Bekasi", level: "SMP" },
  { id: "sdn-bintaro01", name: "SDN Bintaro 01", city: "Jakarta Selatan", level: "SD" },
  { id: "sdn-bekasi05", name: "SDN Bekasi Kota V", city: "Bekasi", level: "SD" },
  { id: "smpn10-jakarta", name: "SMP Negeri 10 Jakarta", city: "Jakarta Barat", level: "SMP" },
  { id: "sma16-jakarta", name: "SMA Negeri 16 Jakarta", city: "Jakarta Barat", level: "SMA" },
  { id: "smk4-jakarta", name: "SMK Negeri 4 Jakarta", city: "Jakarta Pusat", level: "SMK" },
];

export function groupSchoolsByLevel(level?: "SMP" | "SMA" | "SMK") {
  if (!level) return jabodetabekSchools;
  return jabodetabekSchools.filter((school) => school.level === level);
}
