"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Navbar as ThemeLightNavbar } from "@/components/theme-light/Navbar";
import { LIGHT_THEME_ROUTES } from "@/components/theme-light/routes";
import { navItems } from "./navigation";

const LegacyHeader = dynamic(() => import("./LegacyHeader"));

const productsNavItems = navItems
    .filter((item) => item.isVisible !== false)
    .map((item) => ({ ...item, label: item.label.charAt(0) + item.label.slice(1).toLowerCase() }));

export default function Header() {
    const pathname = usePathname();
    if (LIGHT_THEME_ROUTES.includes(pathname as (typeof LIGHT_THEME_ROUTES)[number])) {
        return <ThemeLightNavbar links={productsNavItems} showGetStarted={pathname !== "/contact"} />;
    }
    return <LegacyHeader />;
}
