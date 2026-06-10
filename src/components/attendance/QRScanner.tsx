import { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';
import * as attendanceService from '@/services/attendanceService';
import { toISODate } from '@/utils/date';

interface QRScannerProps {
  onSuccess: () => void;
  onClose: () => void;
}

export function QRScanner({ onSuccess, onClose }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanning, setScanning] = useState(false);
  const [manualId, setManualId] = useState('');
  const processedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationId: number;
    let detector: BarcodeDetector | null = null;

    const start = async () => {
      try {
        if (!('BarcodeDetector' in window)) {
          setScanning(false);
          return;
        }
        detector = new BarcodeDetector({ formats: ['qr_code'] });
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setScanning(true);
        }

        const scan = async () => {
          if (!videoRef.current || !detector) return;
          try {
            const codes = await detector.detect(videoRef.current);
            for (const code of codes) {
              const yuvakId = code.rawValue;
              if (processedRef.current.has(yuvakId)) continue;
              processedRef.current.add(yuvakId);
              await attendanceService.markAttendance(yuvakId, toISODate(), 'Present');
              toast.success('Attendance marked via QR');
              onSuccess();
            }
          } catch {
            /* ignore frame errors */
          }
          animationId = requestAnimationFrame(scan);
        };
        scan();
      } catch {
        setScanning(false);
      }
    };

    start();

    return () => {
      cancelAnimationFrame(animationId);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onSuccess]);

  const handleManual = async () => {
    if (!manualId.trim()) return;
    await attendanceService.markAttendance(manualId.trim(), toISODate(), 'Present');
    toast.success('Attendance marked');
    onSuccess();
  };

  return (
    <div className="space-y-4">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-slate-900">
        <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />
        {!scanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
            <Camera className="mb-2 h-12 w-12 opacity-50" />
            <p className="text-sm opacity-75">
              Camera QR scanning requires BarcodeDetector API.
              <br />
              Use manual ID entry below.
            </p>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Enter Yuvak ID from QR"
          value={manualId}
          onChange={(e) => setManualId(e.target.value)}
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
        />
        <Button onClick={handleManual}>Mark Present</Button>
      </div>
      <Button variant="outline" onClick={onClose} className="w-full">
        <X className="mr-2 h-4 w-4" />
        Close Scanner
      </Button>
    </div>
  );
}

declare global {
  interface BarcodeDetector {
    detect(source: ImageBitmapSource): Promise<{ rawValue: string }[]>;
  }
  var BarcodeDetector: {
    new (options?: { formats: string[] }): BarcodeDetector;
  };
}
