import { useEffect, useRef } from 'react';

export function RpmGauge({ rpm, redline, idleRpm, accentColor = '#00f5ff' }) {
  const canvasRef = useRef(null);
  const animatedRpm = useRef(idleRpm);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2 + 20;
    const radius = Math.min(width, height) / 2 - 30;

    // Smooth RPM animation
    const targetRpm = rpm;
    const diff = targetRpm - animatedRpm.current;
    animatedRpm.current += diff * 0.15;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Background arc
      const startAngle = Math.PI * 0.75;
      const endAngle = Math.PI * 2.25;
      const rpmRange = redline + 500;

      // Draw tick marks and numbers
      ctx.save();
      for (let i = 0; i <= rpmRange; i += 1000) {
        const angle = startAngle + (i / rpmRange) * (endAngle - startAngle);
        const isRedzone = i >= redline;
        const isMajor = i % 2000 === 0;

        const innerRadius = radius - (isMajor ? 25 : 15);
        const outerRadius = radius - 5;

        const x1 = centerX + Math.cos(angle) * innerRadius;
        const y1 = centerY + Math.sin(angle) * innerRadius;
        const x2 = centerX + Math.cos(angle) * outerRadius;
        const y2 = centerY + Math.sin(angle) * outerRadius;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = isRedzone ? '#ff3333' : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = isMajor ? 3 : 1.5;
        ctx.stroke();

        // Numbers
        if (isMajor) {
          const textRadius = radius - 45;
          const textX = centerX + Math.cos(angle) * textRadius;
          const textY = centerY + Math.sin(angle) * textRadius;
          ctx.font = 'bold 14px Inter, system-ui';
          ctx.fillStyle = isRedzone ? '#ff3333' : 'rgba(255,255,255,0.7)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText((i / 1000).toString(), textX, textY);
        }
      }
      ctx.restore();

      // Red zone arc
      const redZoneStart = startAngle + (redline / rpmRange) * (endAngle - startAngle);
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 10, redZoneStart, endAngle);
      ctx.strokeStyle = 'rgba(255, 51, 51, 0.3)';
      ctx.lineWidth = 8;
      ctx.stroke();

      // Active arc (current RPM)
      const currentAngle = startAngle + (animatedRpm.current / rpmRange) * (endAngle - startAngle);
      const gradient = ctx.createLinearGradient(
        centerX - radius, centerY,
        centerX + radius, centerY
      );
      gradient.addColorStop(0, accentColor);
      gradient.addColorStop(1, animatedRpm.current > redline * 0.8 ? '#ff6b00' : accentColor);

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 10, startAngle, currentAngle);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glow effect
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 10, startAngle, currentAngle);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Needle
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(currentAngle + Math.PI / 2);

      // Needle glow
      ctx.shadowColor = animatedRpm.current > redline * 0.9 ? '#ff3333' : accentColor;
      ctx.shadowBlur = 15;

      ctx.beginPath();
      ctx.moveTo(0, -radius + 40);
      ctx.lineTo(-6, 15);
      ctx.lineTo(6, 15);
      ctx.closePath();
      ctx.fillStyle = animatedRpm.current > redline * 0.9 ? '#ff3333' : '#ffffff';
      ctx.fill();

      // Needle center cap
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1a24';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.fill();

      ctx.restore();

      // Digital readout
      ctx.font = 'bold 42px Inter, system-ui';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(Math.round(animatedRpm.current).toLocaleString(), centerX, centerY + 60);

      ctx.font = '14px Inter, system-ui';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillText('RPM', centerX, centerY + 82);
    };

    draw();
  }, [rpm, redline, idleRpm, accentColor]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={280}
        height={280}
        className="mx-auto"
      />
    </div>
  );
}
