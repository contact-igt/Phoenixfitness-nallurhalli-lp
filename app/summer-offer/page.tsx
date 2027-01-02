import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navigation from '../components/Navigation/Navigation';
import Footer from '../components/Footer/Footer';
import LeadForm from '../components/LeadForm/LeadForm';
import styles from './styles.module.css';

export const metadata: Metadata = {
    title: 'Summer Offer | Phoenix Fitness',
    description: 'Share your details, choose your Phoenix Fitness branch and our team will help you get started.',
};

export default function SummerOfferPage() {
    return (
        <div className={styles.page}>
            <Navigation sectionBase="/" />

            <main className={styles.main}>
                <section className={styles.promo}>
                    <Image src="/assets/img20.jpg" alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className={styles.image} />
                    <div className={styles.shade} />

                    <div className={styles.copy}>
                        <Link href="/#pricing" className={styles.back}>
                            <ArrowLeft size={18} aria-hidden="true" /> Back to plans
                        </Link>
                        <p className={styles.eyebrow}>Summer Offer</p>
                        <h1 className={styles.title}>
                            Your summer.
                            <span className={styles.accent}>Your strongest self.</span>
                        </h1>
                        <p className={styles.lead}>
                            Take the first step. Share your details and our team will help you get started.
                        </p>
                    </div>
                </section>

                <section className={styles.formColumn}>
                    <div className={styles.formWidth}>
                        <LeadForm
                            title="Claim your summer offer"
                            offer={{
                                source: 'Summer Offer',
                                subtitle: 'Enter your details and choose your preferred branch.',
                                submitLabel: 'CLAIM MY SUMMER OFFER',
                                note: 'Our team will contact you about your enquiry.',
                            }}
                        />
                    </div>
                </section>
            </main>

            <Footer sectionBase="/" />
        </div>
    );
}
