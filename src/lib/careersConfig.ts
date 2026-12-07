export const CAREERS_EMAIL = "hr@samsanlabs.com";

const configuredApplyMode = process.env.NEXT_PUBLIC_APPLY_MODE;

export const APPLY_MODE: "email" | "form" = configuredApplyMode === "form"
    ? "form"
    : "email";
