'use client';

import React, { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Home, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import styles from './styles.module.css';
import Script from 'next/script';
import { LEAD_BRANCH_KEY, NALLURHALLI, TRIAL_BRANCHES } from '@/app/data/constants';

function chosenBranch() {
    try {
        const branch = sessionStorage.getItem(LEAD_BRANCH_KEY);
        return branch && TRIAL_BRANCHES.includes(branch) ? branch : NALLURHALLI.name;
    } catch {
        return NALLURHALLI.name;
    }
}

export default function ThankYouPage() {
    const branch = useSyncExternalStore(() => () => {}, chosenBranch, () => NALLURHALLI.name);

    return (
        <>
        <Script id="lead-submission-event" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'lead_submission' });`}
        </Script>
        <div className={styles.container}>
            {/* Background gradient */}
            <div className={styles.background}>
                <div className={styles.gradientOrb1}></div>
                <div className={styles.gradientOrb2}></div>
            </div>

            {/* Content */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className={styles.content}
            >
                {/* Success Icon */}
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className={styles.iconWrapper}
                >
                    <CheckCircle className={styles.icon} />
                </motion.div>

                {/* Heading */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className={styles.heading}
                >
                    ENQUIRY <span className={styles.highlight}>RECEIVED</span>
                </motion.h1>

                {/* Subheading */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className={styles.subheading}
                >
                    Phoenix Fitness – {branch}, Bengaluru
                </motion.p>

                {/* Message */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className={styles.message}
                >
                    <p>Thanks for your enquiry. Our {branch} team will contact you to discuss the next steps.</p>
                    <p>If you&apos;re interested in a one-day free trial, our team can help you arrange your visit.</p>
                </motion.div>

                {/* What's Next Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className={styles.nextSteps}
                >
                    <h2 className={styles.nextStepsHeading}>WHAT&apos;S NEXT?</h2>
                    <div className={styles.stepsList}>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>1</div>
                            <div className={styles.stepContent}>
                                <h3>Hear From Our Team</h3>
                                <p>The {branch} team will follow up on your enquiry.</p>
                            </div>
                        </div>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>2</div>
                            <div className={styles.stepContent}>
                                <h3>Discuss Your Goals</h3>
                                <p>Talk with us about gym membership, personal training, or a free trial.</p>
                            </div>
                        </div>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>3</div>
                            <div className={styles.stepContent}>
                                <h3>Plan Your Visit</h3>
                                <p>Arrange a visit to Phoenix Fitness at {branch}.</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* CTA Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className={styles.ctaWrapper}
                >
                    <Link href="/" className={styles.ctaButton}>
                        <Home size={20} />
                        <span>RETURN TO HOME</span>
                        <ArrowRight size={20} className={styles.arrow} />
                    </Link>
                </motion.div>
            </motion.div>
        </div>
        </>
    );
}
