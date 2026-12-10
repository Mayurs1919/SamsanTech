export interface Job {
    id: string;
    title: string;
    slug: string;
    country: string;
    city: string;
    experience: "0-2 Years" | "2-5 Years" | "4-8 Years" | "5-8 Years" | "8+ Years";
    category: "Embedded Engineering" | "HMI Development" | "Connectivity" | "Validation & Testing" | "Systems Engineering";
    type: string;
    description: string;
    skills: string[];
}

export const CAREER_JOBS: Job[] = [
    {
        id: "1",
        title: "Android Automotive HMI Engineer",
        slug: "android-automotive-hmi-engineer",
        country: "India",
        city: "Pune",
        experience: "5-8 Years",
        category: "HMI Development",
        type: "Full-time",
        description: "Develop Android-based automotive cockpit applications with experience in system and user-level app development.",
        skills: ["Java", "Kotlin", "Jetpack", "HMI Development", "Android Automotive"]
    },
    {
        id: "2",
        title: "Automotive IVI Testing Engineer",
        slug: "automotive-ivi-testing-engineer",
        country: "India",
        city: "Pune",
        experience: "2-5 Years",
        category: "Validation & Testing",
        type: "Full-time",
        description: "Validate in-vehicle infotainment systems using CAPL scripting and test automation in automotive environments.",
        skills: ["Embedded C", "CAPL Scripting", "Python", "Robot Framework", "IVI Testing", "Test Automation"]
    },
    {
        id: "3",
        title: "Automotive IVI Testing Engineer",
        slug: "automotive-ivi-testing-engineer-2",
        country: "India",
        city: "Pune",
        experience: "2-5 Years",
        category: "Validation & Testing",
        type: "Full-time",
        description: "Validate in-vehicle infotainment systems using CAPL scripting and test automation in automotive environments.",
        skills: ["Embedded C", "CAPL Scripting", "Python", "Robot Framework", "IVI Testing", "Test Automation"]
    },
    {
        id: "4",
        title: "Embedded Test Engineer",
        slug: "embedded-test-engineer",
        country: "India",
        city: "Pune",
        experience: "0-2 Years",
        category: "Validation & Testing",
        type: "Full-time",
        description: "Support automotive embedded testing through test script execution, test automation, and system validation.",
        skills: ["Embedded C", "Python", "Manual Testing", "CAN Protocol", "Test Automation"]
    },
    {
        id: "5",
        title: "Linux BSP Developer",
        slug: "linux-bsp-developer",
        country: "India",
        city: "Pune",
        experience: "2-5 Years",
        category: "Embedded Engineering",
        type: "Full-time",
        description: "Develop Linux BSPs and drivers across automotive embedded platforms, including Qualcomm, NXP, TI, and Infineon.",
        skills: ["Embedded C", "Linux BSP", "Driver Development", "Qualcomm", "NXP", "TI", "Infineon"]
    },
    {
        id: "6",
        title: "Media Projection Engineer",
        slug: "media-projection-engineer",
        country: "India",
        city: "Pune, Bangalore",
        experience: "2-5 Years",
        category: "HMI Development",
        type: "Full-time",
        description: "Integrate smartphone projection systems, including Android Auto and Apple CarPlay, for automotive platforms.",
        skills: ["Android Auto", "Apple CarPlay", "Media Projection", "System Integration"]
    },
    {
        id: "7",
        title: "Multimedia & Middleware Engineer — OTA, Audio / Video / Framework Engineer",
        slug: "multimedia-middleware-ota-audio-video-framework-engineer",
        country: "India",
        city: "Pune, Bangalore",
        experience: "5-8 Years",
        category: "Embedded Engineering",
        type: "Full-time",
        description: "Develop automotive multimedia and middleware systems across OTA updates, audio/video frameworks, and system integration.",
        skills: ["OTA Updates", "Android Media Framework", "Audio/Video Frameworks", "AOSP", "AAOS", "System Integration"]
    },
    {
        id: "8",
        title: "RTOS Engineer",
        slug: "rtos-engineer",
        country: "India",
        city: "Pune, Bangalore",
        experience: "4-8 Years",
        category: "Embedded Engineering",
        type: "Full-time",
        description: "Develop and integrate real-time embedded software using firm RTOS and soft RTOS approaches.",
        skills: ["Firm RTOS", "Soft RTOS", "Embedded C", "C++", "Real-Time Systems"]
    },
    {
        id: "9",
        title: "Senior Android HMI Developer",
        slug: "senior-android-hmi-developer",
        country: "India",
        city: "Bangalore",
        experience: "5-8 Years",
        category: "HMI Development",
        type: "Full-time",
        description: "Develop advanced Android automotive cockpit interfaces, Kotlin applications, and HMI framework features.",
        skills: ["Java", "Kotlin", "Android SDK", "Android Automotive", "HMI Development"]
    },
    {
        id: "10",
        title: "System Engineer",
        slug: "system-engineer",
        country: "India",
        city: "Pune",
        experience: "8+ Years",
        category: "Systems Engineering",
        type: "Full-time",
        description: "Engineer automotive systems across HVAC, high voltage, body control, and digital cockpit domains.",
        skills: ["HVAC", "High Voltage", "Body Control", "Digital Cockpit", "Requirements Engineering", "System Architecture", "CAN", "LIN", "ISO 26262"]
    }
];
