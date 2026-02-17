'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Star, ThumbsUp, ThumbsDown, MessageSquare, ExternalLink, CheckCircle, Car } from 'lucide-react';
import { SALON_CONFIG } from '@/lib/config';
import { supabase } from '@/lib/supabase';
import { DB_TABLES } from '@/lib/config';
import { toast } from 'sonner';

/**
 * Post-Service Feedback Page
 *
 * This page is linked in the "Ready for Collection" notification.
 * It collects:
 * - Star rating (1-5)
 * - Quick satisfaction toggle
 * - Optional comment
 * - Prompts for Google Review if rating is 4+
 *
 * Benefits:
 * - Collect testimonials for marketing
 * - Identify unhappy customers before they leave bad reviews
 * - Boost Google Reviews (critical for local SEO)
 * - Improve service quality
 */

export default function FeedbackPage() {
    const params = useParams();
    const appointmentId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [appointment, setAppointment] = useState<any>(null);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [wouldRecommend, setWouldRecommend] = useState<boolean | null>(null);
    const [comment, setComment] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Fetch appointment details
    useEffect(() => {
        const fetchAppointment = async () => {
            const { data, error } = await supabase
                .from(DB_TABLES.appointments)
                .select(`*, ${DB_TABLES.services}(name)`)
                .eq('id', appointmentId)
                .single();

            if (data) {
                setAppointment(data);
            }
            setLoading(false);
        };

        fetchAppointment();
    }, [appointmentId]);

    const handleSubmit = async () => {
        if (rating === 0) {
            toast.error('Please select a rating');
            return;
        }

        setSubmitting(true);

        try {
            // Save feedback to database
            const { error } = await supabase
                .from(DB_TABLES.feedback)
                .insert({
                    appointment_id: appointmentId,
                    rating,
                    would_recommend: wouldRecommend,
                    comment: comment.trim() || null,
                    submitted_at: new Date().toISOString()
                });

            if (error) {
                console.error('Feedback error:', error);
                // Continue anyway - don't block the user
            }

            setSubmitted(true);
            toast.success('Thank you for your feedback!');

        } catch {
            // Still show success to user
            setSubmitted(true);
        }

        setSubmitting(false);
    };

    const getRatingText = (r: number) => {
        switch (r) {
            case 1: return 'Poor';
            case 2: return 'Fair';
            case 3: return 'Good';
            case 4: return 'Great';
            case 5: return 'Excellent';
            default: return 'Tap a star';
        }
    };

    const getGoogleReviewUrl = () => {
        // Replace with your actual Google Business Place ID
        // You can find it at: https://developers.google.com/maps/documentation/places/web-service/place-id
        const placeId = 'YOUR_GOOGLE_PLACE_ID';
        return `https://search.google.com/local/writereview?placeid=${placeId}`;
    };

    if (loading) {
        return (
            <div className="container" style={{ maxWidth: '500px', padding: '3rem 1rem', textAlign: 'center' }}>
                <p>Loading...</p>
            </div>
        );
    }

    // Already submitted - show thank you with Google Review prompt
    if (submitted) {
        return (
            <div className="container" style={{ maxWidth: '500px', padding: '3rem 1rem', textAlign: 'center' }}>
                <div style={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: '#22c55e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem'
                }}>
                    <CheckCircle size={40} color="white" />
                </div>

                <h1 style={{ marginBottom: '0.5rem' }}>Thank You!</h1>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
                    Your feedback helps us improve our service.
                </p>

                {/* Google Review Prompt (only if rating is good) */}
                {rating >= 4 && (
                    <div className="glass-panel" style={{
                        padding: '1.5rem',
                        marginBottom: '1.5rem',
                        background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                        border: '1px solid #f59e0b'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', justifyContent: 'center' }}>
                            {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} size={20} fill="#f59e0b" color="#f59e0b" />
                            ))}
                        </div>
                        <h3 style={{ marginBottom: '0.5rem', color: '#92400e' }}>Spread the Word?</h3>
                        <p style={{ fontSize: '0.9rem', color: '#a16207', marginBottom: '1rem' }}>
                            If you enjoyed your experience, a Google review would really help us!
                        </p>
                        <a
                            href={getGoogleReviewUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                background: '#1a73e8'
                            }}
                        >
                            <ExternalLink size={16} />
                            Leave a Google Review
                        </a>
                    </div>
                )}

                {/* Low rating - internal follow-up message */}
                {rating <= 2 && (
                    <div className="glass-panel" style={{
                        padding: '1.5rem',
                        marginBottom: '1.5rem',
                        background: '#fef2f2',
                        border: '1px solid #fecaca'
                    }}>
                        <p style={{ color: '#dc2626', marginBottom: '1rem' }}>
                            We&apos;re sorry to hear your experience wasn&apos;t great. Our manager will be in touch shortly to make things right.
                        </p>
                        <a
                            href={`tel:${SALON_CONFIG.phone}`}
                            className="btn"
                            style={{ border: '1px solid #dc2626', color: '#dc2626' }}
                        >
                            Call Us Now
                        </a>
                    </div>
                )}

                <Link
                    href="/"
                    className="btn"
                    style={{ border: '1px solid var(--color-border)' }}
                >
                    Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '500px', padding: '2rem 1rem' }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--color-primary), #6366f1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem'
                }}>
                    <Car size={28} color="white" />
                </div>
                <h1 style={{ marginBottom: '0.25rem' }}>How Did We Do?</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>
                    {appointment?.client_name ? `Hi ${appointment.client_name.split(' ')[0]}, ` : ''}
                    we&apos;d love your feedback!
                </p>
            </div>

            {/* Service Info */}
            {appointment && (
                <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Service performed</div>
                    <div style={{ fontWeight: 600 }}>
                        {appointment[DB_TABLES.services]?.name || 'Vehicle Service'}
                    </div>
                    {appointment.car_reg && (
                        <div style={{
                            display: 'inline-block',
                            marginTop: '0.5rem',
                            padding: '0.25rem 0.75rem',
                            background: '#fffef0',
                            border: '2px solid #1a1a1a',
                            borderRadius: '4px',
                            fontWeight: 700,
                            fontFamily: 'monospace',
                            fontSize: '0.9rem'
                        }}>
                            {appointment.car_reg}
                        </div>
                    )}
                </div>
            )}

            {/* Star Rating */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem', textAlign: 'center' }}>
                <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 600 }}>
                    Rate your experience
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '0.75rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '0.25rem',
                                transition: 'transform 0.2s'
                            }}
                        >
                            <Star
                                size={40}
                                fill={star <= (hoverRating || rating) ? '#f59e0b' : 'transparent'}
                                color={star <= (hoverRating || rating) ? '#f59e0b' : '#d1d5db'}
                                style={{ transform: star <= (hoverRating || rating) ? 'scale(1.1)' : 'scale(1)' }}
                            />
                        </button>
                    ))}
                </div>
                <div style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: rating >= 4 ? '#22c55e' : rating >= 2 ? '#f59e0b' : rating > 0 ? '#ef4444' : 'var(--color-text-muted)'
                }}>
                    {getRatingText(hoverRating || rating)}
                </div>
            </div>

            {/* Would Recommend */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 600, textAlign: 'center' }}>
                    Would you recommend us to a friend?
                </label>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                        onClick={() => setWouldRecommend(true)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '1rem 2rem',
                            background: wouldRecommend === true ? '#dcfce7' : 'white',
                            border: wouldRecommend === true ? '2px solid #22c55e' : '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer'
                        }}
                    >
                        <ThumbsUp size={24} color={wouldRecommend === true ? '#22c55e' : '#6b7280'} />
                        <span style={{ fontWeight: 600, color: wouldRecommend === true ? '#22c55e' : 'inherit' }}>Yes</span>
                    </button>
                    <button
                        onClick={() => setWouldRecommend(false)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '1rem 2rem',
                            background: wouldRecommend === false ? '#fef2f2' : 'white',
                            border: wouldRecommend === false ? '2px solid #ef4444' : '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer'
                        }}
                    >
                        <ThumbsDown size={24} color={wouldRecommend === false ? '#ef4444' : '#6b7280'} />
                        <span style={{ fontWeight: 600, color: wouldRecommend === false ? '#ef4444' : 'inherit' }}>No</span>
                    </button>
                </div>
            </div>

            {/* Comment */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                    <MessageSquare size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Any additional comments? (optional)
                </label>
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what went well or how we can improve..."
                    rows={3}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        resize: 'vertical',
                        fontSize: '1rem'
                    }}
                />
            </div>

            {/* Submit Button */}
            <button
                onClick={handleSubmit}
                disabled={rating === 0 || submitting}
                className="btn btn-primary"
                style={{
                    width: '100%',
                    padding: '1rem',
                    fontSize: '1.1rem',
                    opacity: rating === 0 ? 0.5 : 1
                }}
            >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>

            {/* Privacy Note */}
            <p style={{
                marginTop: '1rem',
                fontSize: '0.8rem',
                color: 'var(--color-text-muted)',
                textAlign: 'center'
            }}>
                Your feedback helps us serve you better. All responses are confidential.
            </p>
        </div>
    );
}
