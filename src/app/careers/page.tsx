import type { Metadata } from "next";
import "../solutions/theme-light.css";
import { inter, manrope } from "../solutions/fonts";
import CareersClient from "./CareersClient";
import { CAREER_JOBS } from "@/data/careers";
import { APPLY_MODE } from "@/lib/careersConfig";

export const metadata: Metadata = {
    title: "Careers | SAMSAN",
};

export default async function CareersPage({
    searchParams,
}: {
    searchParams: Promise<{ apply?: string | string[] }>;
}) {
    const query = await searchParams;
    const applySlug = Array.isArray(query.apply) ? query.apply[0] : query.apply;
    const applyRequested = APPLY_MODE === "email" && query.apply !== undefined;
    const initialApplyTitle = applyRequested
        ? CAREER_JOBS.find((job) => job.slug === applySlug)?.title ?? "General Application"
        : null;

    return (
        <CareersClient
            fontClassName={`${inter.variable} ${manrope.variable}`}
            initialApplyTitle={initialApplyTitle}
        />
    );
}
