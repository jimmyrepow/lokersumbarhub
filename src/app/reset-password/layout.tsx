import type { Metadata } from "next";
import { PrivateLayout } from "@/components/layout/private-layout";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Atur Ulang Kata Sandi", "Buat kata sandi baru untuk akun SUMBARHUB.");

export default PrivateLayout;
