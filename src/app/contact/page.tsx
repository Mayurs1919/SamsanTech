import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import "../solutions/theme-light.css";
import { redirect } from "next/navigation";
import { APPLY_MODE } from "@/lib/careersConfig";

export const metadata: Metadata = {
    title: "Contact | SAMSAN",
};

export default async function ContactPage({
    searchParams,
}: {
    searchParams: Promise<{ type?: string | string[]; product?: string | string[]; role?: string | string[] }>;
}) {
    const query = await searchParams;
    const type = Array.isArray(query.type) ? query.type[0] : query.type;
    const product = Array.isArray(query.product) ? query.product[0] : query.product;
    const role = Array.isArray(query.role) ? query.role[0] : query.role;

    if (APPLY_MODE === "email" && (type === "careers" || product === "careers")) {
        redirect(`/careers?apply=${encodeURIComponent(role ?? "")}`);
    }

    return <ContactClient />;
}
