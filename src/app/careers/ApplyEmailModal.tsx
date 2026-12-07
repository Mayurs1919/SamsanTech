"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/theme-light/Button";
import { CAREERS_EMAIL } from "@/lib/careersConfig";

type ApplyEmailModalProps = {
    roleTitle: string;
    onClose: () => void;
};

export default function ApplyEmailModal({ roleTitle, onClose }: ApplyEmailModalProps) {
    const dialogRef = useRef<HTMLElement>(null);
    const [copiedAddress, setCopiedAddress] = useState(false);
    const [copiedSubject, setCopiedSubject] = useState(false);
    const subject = `Application for ${roleTitle}`;
    const body = [
        "Dear HR Team,",
        "I would like to apply for the position of " + roleTitle + ".",
        "Full name:",
        "Phone:",
        "Email:",
        "Total experience (in years):",
        "Current company:",
        "Notice period:",
        "LinkedIn / portfolio:",
        "Please find my resume attached.",
        "Regards,",
    ].join("\r\n");
    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(body);
    const mailtoHref = `mailto:${CAREERS_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`;
    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CAREERS_EMAIL)}&su=${encodedSubject}&body=${encodedBody}`;
    const outlookHref = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(CAREERS_EMAIL)}&subject=${encodedSubject}&body=${encodedBody}`;

    useEffect(() => {
        const previouslyFocused = document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.querySelector<HTMLElement>("[data-modal-autofocus]")?.focus();

        return () => {
            document.body.style.overflow = previousOverflow;
            previouslyFocused?.focus();
        };
    }, []);

    const copyText = async (text: string, kind: "address" | "subject") => {
        try {
            await navigator.clipboard.writeText(text);
            if (kind === "address") {
                setCopiedAddress(true);
                window.setTimeout(() => setCopiedAddress(false), 1800);
            } else {
                setCopiedSubject(true);
                window.setTimeout(() => setCopiedSubject(false), 1800);
            }
        } catch {
            // Clipboard access can be unavailable outside a secure browser context.
        }
    };

    const trapFocus = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape") {
            event.preventDefault();
            onClose();
            return;
        }
        if (event.key !== "Tab" || !dialogRef.current) return;

        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    return (
        <div
            className="careers-apply-modal-backdrop"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                ref={dialogRef}
                className="careers-apply-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="careers-apply-modal-title"
                aria-describedby="careers-apply-modal-description"
                onKeyDown={trapFocus}
            >
                <button
                    type="button"
                    className="careers-apply-modal-close"
                    aria-label="Close application options"
                    onClick={onClose}
                >
                    <span aria-hidden="true">×</span>
                </button>
                <h2 id="careers-apply-modal-title">Apply for {roleTitle}</h2>
                <p id="careers-apply-modal-description" className="careers-apply-modal-description">
                    Send your application by email to {CAREERS_EMAIL}. Please attach your resume.
                </p>
                <div className="careers-apply-email-row">
                    <a href={`mailto:${CAREERS_EMAIL}`} className="careers-apply-email-address">{CAREERS_EMAIL}</a>
                    <Button
                        type="button"
                        variant="outline"
                        className="careers-apply-copy-button"
                        onClick={() => void copyText(CAREERS_EMAIL, "address")}
                    >
                        {copiedAddress ? "Copied" : "Copy address"}
                    </Button>
                </div>
                <div className="careers-apply-modal-actions">
                    <Button href={mailtoHref} variant="primary" data-modal-autofocus>
                        Open in my email app
                    </Button>
                    <Button href={gmailHref} variant="outline" target="_blank" rel="noopener noreferrer">
                        Open in Gmail
                    </Button>
                    <Button href={outlookHref} variant="outline" target="_blank" rel="noopener noreferrer">
                        Open in Outlook
                    </Button>
                </div>
                <button
                    type="button"
                    className="careers-apply-copy-subject"
                    onClick={() => void copyText(subject, "subject")}
                >
                    {copiedSubject ? "Copied" : "Copy subject line"}
                </button>
                <p className="careers-apply-copy-status" aria-live="polite">
                    {copiedAddress || copiedSubject ? "Copied to clipboard." : ""}
                </p>
            </section>
        </div>
    );
}
