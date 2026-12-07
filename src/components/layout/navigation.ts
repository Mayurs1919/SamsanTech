interface SubmenuItem {
    label: string;
    href: string;
}

interface NavItem {
    label: string;
    href: string;
    submenu?: SubmenuItem[];
    isVisible?: boolean;
}

export const navItems: NavItem[] = [
    { label: "Home", href: "/", isVisible: true },
    { label: "Engineering Offerings", href: "/engineering-offerings", isVisible: true },
    { label: "Products & Accelerators", href: "/products-and-accelerators", isVisible: true },
    { label: "Stories", href: "/labs-and-delivery", isVisible: true },
    { label: "Consulting & Staffing", href: "/consulting-staffing", isVisible: true },
    { label: "About", href: "/about", isVisible: true },
    { label: "Careers", href: "/careers", isVisible: true },
    { label: "Engagement Models", href: "/engagement-models", isVisible: false },
];


