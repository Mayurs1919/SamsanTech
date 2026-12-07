"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Footer as ThemeLightFooter } from "@/components/theme-light/Footer";
import { LIGHT_THEME_ROUTES } from "@/components/theme-light/routes";

const LegacyFooter = dynamic(() => import("./LegacyFooter"));

const productsFooterLinks = [
    { label: "Home", href: "/" },
    { label: "Engineering Offerings", href: "/engineering-offerings" },
    { label: "Products & Accelerators", href: "/products-and-accelerators" },
    { label: "Stories", href: "/labs-and-delivery" },
    { label: "Consulting & Staffing", href: "/consulting-staffing" },
    { label: "About", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Contact", href: "/contact" },
];

export default function Footer() {
    const pathname = usePathname();
    if (LIGHT_THEME_ROUTES.includes(pathname as (typeof LIGHT_THEME_ROUTES)[number])) {
        return <ThemeLightFooter
            description="A specialized design house for Software Defined Vehicles, connected mobility, and AI-driven automotive innovation."
            navigationLinks={productsFooterLinks}
            contactDetails={["india@samsanlabs.com", "+91 89569 27909", "STPI New Building, Rajiv Gandhi Infotech Park, Phase I, Hinjawadi, Pune 411057, India"]}
            copyright={`© ${new Date().getFullYear()} SAMSAN Technische Labs Pvt. Ltd. All rights reserved.`}
        />;
    }
    return <LegacyFooter />;
}
