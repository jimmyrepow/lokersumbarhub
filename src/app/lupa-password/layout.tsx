import type { Metadata } from "next";
import { PrivateLayout } from "@/components/layout/private-layout";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Lupa Kata Sandi", "Atur ulang kata sandi akun SUMBARHUB.");

export default PrivateLayout;
