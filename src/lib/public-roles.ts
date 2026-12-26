export type PublicRole = {
  code: string;
  name: string;
  description: string | null;
  appRole: "job_seeker" | "employer" | "admin";
  homePath: string;
};

export const FALLBACK_PUBLIC_ROLES: PublicRole[] = [
  { code: "job_seeker", name: "Pencari Kerja", description: "Mencari lowongan kerja dan mengelola lamaran di LokerSumbarHub.", appRole: "job_seeker", homePath: "/dashboard" },
  { code: "employer", name: "Perusahaan", description: "Mengelola profil perusahaan dan mempublikasikan lowongan kerja.", appRole: "employer", homePath: "/employer" },
  { code: "pic", name: "PIC (Team Maintenance)", description: "Penanggung jawab lapangan / Point of Contact yang dapat dihubungi tim.", appRole: "job_seeker", homePath: "/dashboard" },
  { code: "leader", name: "Leader (Team Maintenance)", description: "Pemimpin tim maintenance yang mengoordinasikan PIC dan anggota.", appRole: "job_seeker", homePath: "/dashboard" },
];
