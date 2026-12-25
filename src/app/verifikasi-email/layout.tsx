import type { Metadata } from "next";
import { PrivateLayout } from "@/components/layout/private-layout";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Verifikasi Email", "Verifikasi alamat email akun SUMBARHUB.");

export default PrivateLayout;
