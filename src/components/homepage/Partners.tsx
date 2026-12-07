import { Eyebrow } from "@/components/theme-light/Eyebrow";

const technologies = [
    "AUTOSAR",
    "QNX",
    "Vector Tools",
    "Elektrobit",
    "Green Hills",
    "Wind River",
    "Android Automotive",
    "Linux",
    "Cloud-Native Stacks"
];

export default function Partners() {
    return (
        <section className="home-platforms-section">
            <div className="container">
                <header className="home-platforms-heading">
                    <Eyebrow>Ecosystem expertise</Eyebrow>
                    <h2>Platforms &amp; Tools Our Teams Work With</h2>
                    <p>
                        Our engineers work across leading automotive platforms, tools, operating systems, and middleware ecosystems including AUTOSAR, QNX, Vector tools, Elektrobit, Green Hills, Wind River, Android Automotive, Linux, and cloud-native stacks.
                    </p>
                </header>
                <div className="home-platforms-chips" aria-label="Platforms and tools">
                    {technologies.map((tech) => (
                        <span key={tech} className="tl-chip home-platform-chip">{tech}</span>
                    ))}
                </div>
            </div>
        </section>
    );
}
