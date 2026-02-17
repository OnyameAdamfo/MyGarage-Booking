'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Trash2, Check, RotateCcw } from 'lucide-react';

interface SignatureCaptureProps {
    onSave: (signatureData: string, name: string) => void;
    onCancel?: () => void;
    appointmentId?: string;
    title?: string;
    description?: string;
}

/**
 * Customer Signature Capture Component
 *
 * Features:
 * - Touch and mouse drawing support
 * - Smooth line rendering
 * - Name input for legal validity
 * - Timestamp capture
 * - Data URL export (PNG)
 * - Clear/redo functionality
 *
 * Usage:
 * <SignatureCapture
 *   onSave={(dataUrl, name) => { ... }}
 *   title="Authorization Required"
 *   description="Please sign below to authorize the repair work"
 * />
 */
export default function SignatureCapture({
    onSave,
    onCancel,
    title = 'Customer Signature',
    description = 'Sign below to authorize the work'
}: SignatureCaptureProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);
    const [signerName, setSignerName] = useState('');
    const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);

    // Initialize canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * 2; // Retina support
        canvas.height = rect.height * 2;
        ctx.scale(2, 2);

        // Set drawing style
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Fill white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw signature line
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(20, rect.height - 30);
        ctx.lineTo(rect.width - 20, rect.height - 30);
        ctx.stroke();

        // Reset for drawing
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2.5;
    }, []);

    const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();

        if ('touches' in e) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top
            };
        }
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        setIsDrawing(true);
        const coords = getCoordinates(e);
        setLastPoint(coords);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        if (!isDrawing || !lastPoint) return;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const coords = getCoordinates(e);

        // Draw smooth line
        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();

        setLastPoint(coords);
        setHasSignature(true);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        setLastPoint(null);
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const rect = canvas.getBoundingClientRect();

        // Clear canvas
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Redraw signature line
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(20, rect.height - 30);
        ctx.lineTo(rect.width - 20, rect.height - 30);
        ctx.stroke();

        // Reset for drawing
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2.5;

        setHasSignature(false);
    };

    const handleSave = () => {
        if (!hasSignature || !signerName.trim()) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        // Get signature as data URL
        const dataUrl = canvas.toDataURL('image/png');

        onSave(dataUrl, signerName.trim());
    };

    return (
        <div style={{
            background: 'white',
            borderRadius: 'var(--radius-sm)',
            padding: '1.5rem',
            border: '1px solid var(--color-border)'
        }}>
            {/* Header */}
            <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ marginBottom: '0.25rem' }}>{title}</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
                    {description}
                </p>
            </div>

            {/* Signer Name Input */}
            <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>
                    Full Name (required)
                </label>
                <input
                    type="text"
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    placeholder="Enter your full name"
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '1rem'
                    }}
                />
            </div>

            {/* Signature Canvas */}
            <div style={{
                position: 'relative',
                marginBottom: '1rem',
                border: '2px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                background: '#fafafa'
            }}>
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    style={{
                        width: '100%',
                        height: '150px',
                        cursor: 'crosshair',
                        touchAction: 'none'
                    }}
                />

                {/* Clear Button */}
                {hasSignature && (
                    <button
                        onClick={clearSignature}
                        style={{
                            position: 'absolute',
                            top: '0.5rem',
                            right: '0.5rem',
                            background: 'white',
                            border: '1px solid var(--color-border)',
                            borderRadius: '6px',
                            padding: '0.4rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        title="Clear signature"
                    >
                        <RotateCcw size={16} color="var(--color-text-muted)" />
                    </button>
                )}

                {/* Placeholder text */}
                {!hasSignature && (
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        color: '#9ca3af',
                        fontSize: '0.9rem',
                        pointerEvents: 'none'
                    }}>
                        Sign here with finger or mouse
                    </div>
                )}
            </div>

            {/* Timestamp */}
            <div style={{
                fontSize: '0.8rem',
                color: 'var(--color-text-muted)',
                marginBottom: '1rem',
                textAlign: 'center'
            }}>
                {new Date().toLocaleString('en-GB', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                {onCancel && (
                    <button
                        onClick={onCancel}
                        className="btn"
                        style={{ border: '1px solid var(--color-border)' }}
                    >
                        Cancel
                    </button>
                )}
                <button
                    onClick={handleSave}
                    className="btn btn-primary"
                    disabled={!hasSignature || !signerName.trim()}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        opacity: (!hasSignature || !signerName.trim()) ? 0.5 : 1
                    }}
                >
                    <Check size={16} />
                    Confirm & Sign
                </button>
            </div>

            {/* Legal Text */}
            <div style={{
                marginTop: '1rem',
                padding: '0.75rem',
                background: '#f8fafc',
                borderRadius: '6px',
                fontSize: '0.75rem',
                color: 'var(--color-text-muted)',
                lineHeight: 1.4
            }}>
                By signing above, I authorize the repair work as quoted and agree to the terms of service.
                This digital signature is legally binding and timestamped for record keeping.
            </div>
        </div>
    );
}
