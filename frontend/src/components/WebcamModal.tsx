import React, { useRef, useState, useEffect } from 'react';
import { X, Camera, RefreshCw, CheckCircle2 } from 'lucide-react';

interface WebcamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

export const WebcamModal: React.FC<WebcamModalProps> = ({ isOpen, onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCapturedDataUrl(null);
      setCameraError(null);
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        .then((mediaStream) => {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        })
        .catch((err) => {
          console.error('Webcam access error:', err);
          setCameraError('Camera access unavailable. You can upload an image file instead.');
        });
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleSnap = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        setCapturedDataUrl(dataUrl);
      }
    }
  };

  const handleUsePhoto = () => {
    if (!capturedDataUrl) return;
    
    fetch(capturedDataUrl)
      .then(res => res.blob())
      .then(blob => {
        const photoFile = new File([blob], `camera_snapshot_${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(photoFile);
        onClose();
      });
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '560px',
        padding: '1.75rem',
        borderRadius: '24px',
        position: 'relative',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        textAlign: 'center'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)'
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <Camera size={22} color="var(--primary)" />
          <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Live Camera Snapshot</h3>
        </div>

        {cameraError ? (
          <div style={{ padding: '2rem 1rem', background: '#fef2f2', color: '#991b1b', borderRadius: '14px', marginBottom: '1.25rem' }}>
            <p style={{ fontWeight: 600, marginBottom: '0.75rem' }}>{cameraError}</p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onCapture(e.target.files[0]);
                  onClose();
                }
              }}
              style={{ display: 'inline-block' }}
            />
          </div>
        ) : (
          <div style={{ position: 'relative', width: '100%', borderRadius: '16px', overflow: 'hidden', background: '#000', marginBottom: '1.25rem', height: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {capturedDataUrl ? (
              <img src={capturedDataUrl} alt="Snapshot preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>
        )}

        {!cameraError && (
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            {capturedDataUrl ? (
              <>
                <button
                  type="button"
                  className="nav-tab"
                  onClick={() => setCapturedDataUrl(null)}
                  style={{ background: 'white', border: '1px solid var(--border-color)', padding: '0.7rem 1.2rem' }}
                >
                  <RefreshCw size={16} /> Retake
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleUsePhoto}
                  style={{ padding: '0.7rem 1.5rem', background: '#059669' }}
                >
                  <CheckCircle2 size={16} /> Use Snapshot
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={handleSnap}
                style={{ padding: '0.8rem 2rem' }}
              >
                <Camera size={18} /> Snap Photo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
