'use client';

import React, { useEffect, useId, useRef, useState, Suspense } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSearchParams } from 'next/navigation';
import { LEAD_BRANCH_KEY, TRIAL_BRANCHES } from '@/app/data/constants';
import { UTM_FIELDS } from '@/app/data/utm';
import useUTMSource from '@/app/hooks/useUTMSource';
import BranchSelect from './BranchSelect';
import styles from './styles.module.css';

const formSchema = z.object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    email: z.string().trim().email({ message: "Enter a valid email address." }).max(254),
    phone: z.string().regex(/^[0-9]{10}$/, { message: "Phone number must be 10 digits." }),
    branch: z.enum(TRIAL_BRANCHES, { message: "Please select a branch." }),
});

type FormData = z.infer<typeof formSchema>;

// `offer` is the wording used on a campaign page; `label` and `placeholder` are the field's own.
const FIELDS = [
    { name: 'name', type: 'text', autoComplete: 'name', label: 'Name', placeholder: 'NAME', offer: ['Full name', 'Enter your full name'] },
    { name: 'email', type: 'email', autoComplete: 'email', label: 'Email', placeholder: 'EMAIL', offer: ['Email address', 'Enter your email'] },
    { name: 'phone', type: 'tel', autoComplete: undefined, label: 'Phone', placeholder: 'PHONE', offer: ['Phone number', 'Enter your phone number'] },
] as const;

interface LeadFormProps {
    title?: string;
    showTitle?: boolean;
    /** Campaign pages: shows visible labels and records the campaign as the enquiry source. */
    offer?: { source: string; subtitle: string; submitLabel: string; note: string };
}

function LeadFormInner({ title = "Get your chance to start your free trial", showTitle = true, offer }: LeadFormProps) {
    useUTMSource();
    const id = useId();
    const sending = useRef(false);

    const searchParams = useSearchParams();
    const plan = searchParams.get('plan');
    const [isLoading, setIsLoading] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        resolver: zodResolver(formSchema),
    });

    // Coming back with the browser's Back button can restore the page mid-"SUBMITTING".
    useEffect(() => {
        const restore = (e: PageTransitionEvent) => {
            if (!e.persisted) return;
            sending.current = false;
            setIsLoading(false);
        };
        window.addEventListener('pageshow', restore);
        return () => window.removeEventListener('pageshow', restore);
    }, []);

    const onSubmit = async (data: FormData) => {
        if (sending.current) return;
        sending.current = true;
        try {
            setIsLoading(true);
            setSubmitError(null);

            const hasUrlAttribution = UTM_FIELDS.some(field => searchParams.get(field)?.trim());
            const attribution = Object.fromEntries(UTM_FIELDS.map(field => {
                if (hasUrlAttribution) return [field, searchParams.get(field)?.trim() || ""];
                try {
                    return [field, localStorage.getItem(field) || ""];
                } catch {
                    return [field, ""];
                }
            }));
            if (offer) {
                // Label the campaign without erasing where an ad or referral visitor came from.
                const from = attribution.utm_source;
                attribution.utm_source = !from || ['direct', 'website', window.location.hostname].includes(from)
                    ? offer.source
                    : `${offer.source} (${from})`;
            }
            const payload = {
                name: data.name.trim(),
                email: data.email.trim(),
                mobile_number: `+91 ${data.phone}`,
                branch: data.branch,
                ...attribution,
            };

            const response = await fetch("/api/leads", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                let message = "Registration failed. Please try again.";

                try {
                    const errorBody = await response.json();
                    message = errorBody.message || errorBody.error || message;
                } catch {
                    // Keep the fallback message when the API does not return JSON.
                }

                throw new Error(message);
            }

            try {
                sessionStorage.setItem(LEAD_BRANCH_KEY, data.branch);
            } catch {
                // The thank-you page falls back to its default wording.
            }
            // Stay locked until the thank-you page replaces this one.
            window.location.assign("/thank-you");
        } catch (error) {
            console.error("Error submitting form:", error);
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "There was an error submitting your form. Please try again."
            );
            sending.current = false;
            setIsLoading(false);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();
        await handleSubmit(onSubmit)(e);
    };

    return (
        <div className={offer ? `${styles.formCard} ${styles.offer}` : styles.formCard}>
            {showTitle && <h2 className={styles.formHeading}>{title}</h2>}
            {offer && <p className={styles.subtitle}>{offer.subtitle}</p>}
            {plan && (
                <div className={styles.planBadge}>
                    PLAN: <span className={styles.planName}>{plan.replace('-', ' ')}</span>
                </div>
            )}

            <form className={styles.form} onSubmit={handleFormSubmit} noValidate aria-busy={isLoading}>
                {FIELDS.map(field => {
                    const error = errors[field.name]?.message;
                    const inputId = `${id}-${field.name}`;
                    return (
                        <div key={field.name} className={styles.inputGroup}>
                            <label htmlFor={inputId} className={styles.label}>
                                {offer ? field.offer[0] : field.label}
                            </label>
                            <input
                                {...register(field.name)}
                                id={inputId}
                                type={field.type}
                                placeholder={offer ? field.offer[1] : field.placeholder}
                                autoComplete={field.autoComplete}
                                className={styles.input}
                                disabled={isLoading}
                                aria-required="true"
                                aria-invalid={Boolean(error)}
                                aria-describedby={error ? `${inputId}-error` : undefined}
                            />
                            {error && <p id={`${inputId}-error`} className={styles.errorText}>{error}</p>}
                        </div>
                    );
                })}

                <Controller
                    control={control}
                    name="branch"
                    render={({ field, fieldState }) => (
                        <BranchSelect
                            {...field}
                            label={offer ? 'Preferred branch' : 'Select branch'}
                            options={TRIAL_BRANCHES}
                            disabled={isLoading}
                            error={fieldState.error?.message}
                        />
                    )}
                />

                <button
                    className={styles.submitButton}
                    type="submit"
                    disabled={isLoading}
                >
                    {isLoading ? 'SUBMITTING...' : offer?.submitLabel ?? 'CLAIM FREE TRIAL'}
                </button>

                {submitError && (
                    <p className={`${styles.errorText} ${styles.submitError}`} role="alert">
                        {submitError}
                    </p>
                )}
            </form>
            {offer && <p className={styles.note}>{offer.note}</p>}
        </div>
    );
}

export default function LeadForm(props: LeadFormProps) {
    return (
        <Suspense fallback={null}>
            <LeadFormInner {...props} />
        </Suspense>
    );
}
