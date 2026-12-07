'use client';

import React, { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSearchParams } from 'next/navigation';
import { NALLURHALLI } from '@/app/data/constants';
import { UTM_FIELDS } from '@/app/data/utm';
import useUTMSource from '@/app/hooks/useUTMSource';
import styles from './styles.module.css';

const formSchema = z.object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    email: z.string().trim().email({ message: "Enter a valid email address." }).max(254),
    phone: z.string().regex(/^[0-9]{10}$/, { message: "Phone number must be 10 digits." }),
});

type FormData = z.infer<typeof formSchema>;

interface LeadFormProps {
    title?: string;
    showTitle?: boolean;
}

function LeadFormInner({ title = "Get your chance to start your free trial", showTitle = true }: LeadFormProps) {
    useUTMSource();

    const searchParams = useSearchParams();
    const plan = searchParams.get('plan');
    const [isLoading, setIsLoading] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        resolver: zodResolver(formSchema),
    });

    const onSubmit = async (data: FormData) => {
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
            const payload = {
                name: data.name.trim(),
                email: data.email.trim(),
                mobile_number: `+91 ${data.phone}`,
                branch: NALLURHALLI.name,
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

            window.location.assign("/thank-you");
        } catch (error) {
            console.error("Error submitting form:", error);
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "There was an error submitting your form. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();
        await handleSubmit(onSubmit)(e);
    };

    return (
        <div className={styles.formCard}>
            {showTitle && <h3 className={styles.formHeading}>{title}</h3>}
            {plan && (
                <div className={styles.planBadge}>
                    PLAN: <span className={styles.planName}>{plan.replace('-', ' ')}</span>
                </div>
            )}

            <form className={styles.form} onSubmit={handleFormSubmit} noValidate>
                <div className={styles.inputGroup}>
                    <input
                        {...register("name")}
                        type="text"
                        placeholder="NAME"
                        autoComplete="name"
                        className={styles.input}
                        disabled={isLoading}
                    />
                    {errors.name && (
                        <p className={styles.errorText}>{errors.name.message}</p>
                    )}
                </div>

                <div className={styles.inputGroup}>
                    <input
                        {...register("email")}
                        type="email"
                        placeholder="EMAIL"
                        autoComplete="email"
                        className={styles.input}
                        disabled={isLoading}
                    />
                    {errors.email && (
                        <p className={styles.errorText}>{errors.email.message}</p>
                    )}
                </div>

                <div className={styles.inputGroup}>
                    <input
                        {...register("phone")}
                        type="tel"
                        placeholder="PHONE"
                        className={styles.input}
                        disabled={isLoading}
                    />
                    {errors.phone && (
                        <p className={styles.errorText}>{errors.phone.message}</p>
                    )}
                </div>

                <button
                    className={styles.submitButton}
                    type="submit"
                    disabled={isLoading}
                >
                    {isLoading ? 'SUBMITTING...' : 'CLAIM FREE TRIAL'}
                </button>

                {submitError && (
                    <p className={styles.errorText} role="alert">
                        {submitError}
                    </p>
                )}
            </form>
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
