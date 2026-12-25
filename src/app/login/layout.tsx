import type { Metadata } from "next";
import { PrivateLayout } from "@/components/layout/private-layout";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Masuk ke Akun SUMBARHUB", "Masuk ke akun LokerSumbarHub untuk mengelola lamaran dan lowongan.");

export default PrivateLayout;
