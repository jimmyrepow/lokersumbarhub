import type { Metadata } from "next";
import { PrivateLayout } from "@/components/layout/private-layout";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Daftar Akun SUMBARHUB", "Daftar akun pencari kerja atau perusahaan di LokerSumbarHub.");

export default PrivateLayout;
