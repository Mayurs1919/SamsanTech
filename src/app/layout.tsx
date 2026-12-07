import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";


export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
};

export const metadata: Metadata = {
    title: {
        default: "SAMSAN Technische Labs Pvt. Ltd. — Software Defined Vehicle Engineering",
        template: "%s | SAMSAN Technische Labs Pvt. Ltd.",
    },
    description:
        "SAMSAN Technische Labs Pvt. Ltd. is a specialized design house for Software Defined Vehicles, delivering embedded systems, cloud telemetry platforms, and AI architectures for connected mobility.",
    keywords: [
        "automotive software", "SDV", "software defined vehicle", "embedded systems",
        "ADAS", "telematics", "automotive AI", "HMI", "AUTOSAR",
    ],
    openGraph: {
        siteName: "SAMSAN Technische Labs Pvt. Ltd.",
        locale: "en_IN",
        type: "website",
    },
};

export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" data-scroll-behavior="smooth">
            <body>
                <Header />
                <main id="main-content" tabIndex={-1} style={{ outline: "none", overflowX: "hidden" }}>
                    {children}
                </main>
                <Footer />

            </body>
        </html>
    );
}
