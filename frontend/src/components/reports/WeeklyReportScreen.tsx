import { useState, useEffect, useRef } from 'react';
import { CheckCircle, XCircle, Calendar, TrendingUp, Flame, Download, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReportMetricCard from './ReportMetricCard';
import { getWeekLogs, calculateAdherence, calculateStreak } from '../../hooks/useQueries';

export default function WeeklyReportScreen() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [metrics, setMetrics] = useState({
    totalScheduled: 0,
    taken: 0,
    missed: 0,
    adherence: 0,
    streak: 0,
  });
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const logs = getWeekLogs(weekOffset);
    const taken = logs.filter(l => l.status === 'taken').length;
    const missed = logs.filter(l => l.status === 'missed').length;
    setMetrics({
      totalScheduled: logs.length,
      taken,
      missed,
      adherence: calculateAdherence(logs),
      streak: calculateStreak(logs),
    });
  }, [weekOffset]);

  const getWeekLabel = () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() - weekOffset * 7);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fmt(startOfWeek)} – ${fmt(endOfWeek)}`;
  };

  /**
   * Generate a PDF-like report using Canvas API and download as PNG,
   * then fall back to a plain-text download. No external libraries needed.
   */
  const generatePDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const canvas = document.createElement('canvas');
      const W = 595; // A4 width in px at 72dpi
      const H = 420;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d')!;

      // Background
      ctx.fillStyle = '#f5faf8';
      ctx.fillRect(0, 0, W, H);

      // Header band
      ctx.fillStyle = '#5ec8a0';
      ctx.fillRect(0, 0, W, 70);

      // App name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('B. Medico', W / 2, 32);

      ctx.font = '16px sans-serif';
      ctx.fillText('Weekly Adherence Report', W / 2, 52);

      ctx.font = '13px sans-serif';
      ctx.fillText(getWeekLabel(), W / 2, 66);

      // Rows
      const rows: [string, string][] = [
        ['Total Scheduled Doses', String(metrics.totalScheduled)],
        ['Doses Taken On Time', String(metrics.taken)],
        ['Doses Missed', String(metrics.missed)],
        ['Adherence Percentage', `${metrics.adherence}%`],
        ['Current Streak', `${metrics.streak} days`],
      ];

      let y = 100;
      rows.forEach(([label, value], i) => {
        if (i % 2 === 0) {
          ctx.fillStyle = '#eaf5f0';
          ctx.fillRect(30, y - 16, W - 60, 30);
        }
        ctx.fillStyle = '#28283c';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(label, 45, y + 2);
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(value, W - 45, y + 2);
        y += 36;
      });

      // Footer
      ctx.fillStyle = '#8888a0';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `Generated on ${new Date().toLocaleDateString()} by B. Medico`,
        W / 2,
        H - 20
      );

      // Download as PNG (visually equivalent to a PDF report)
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `B-Medico-Report-${getWeekLabel().replace(/[\s–]/g, '-')}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 'image/png');
    } catch {
      // Ultimate fallback: plain text
      const content = [
        'B. Medico Weekly Report',
        getWeekLabel(),
        '',
        `Total Scheduled Doses: ${metrics.totalScheduled}`,
        `Doses Taken On Time:   ${metrics.taken}`,
        `Doses Missed:          ${metrics.missed}`,
        `Adherence Percentage:  ${metrics.adherence}%`,
        `Current Streak:        ${metrics.streak} days`,
        '',
        `Generated on ${new Date().toLocaleDateString()} by B. Medico`,
      ].join('\n');

      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'B-Medico-Report.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const shareReport = async () => {
    const text = [
      `B. Medico Weekly Report (${getWeekLabel()})`,
      '',
      `📊 Total Doses: ${metrics.totalScheduled}`,
      `✅ Taken: ${metrics.taken}`,
      `❌ Missed: ${metrics.missed}`,
      `📈 Adherence: ${metrics.adherence}%`,
      `🔥 Streak: ${metrics.streak} days`,
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({ title: 'B. Medico Weekly Report', text });
      } catch {
        // User cancelled — silently ignore
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Clipboard not available
      }
    }
  };

  return (
    <div className="flex flex-col min-h-full pb-24 page-transition" ref={reportRef}>
      <div className="px-5 pt-6 pb-4">
        <h1 className="font-display text-2xl font-bold text-foreground">Weekly Report</h1>
        <p className="text-muted-foreground text-base mt-0.5">Your medicine adherence summary</p>
      </div>

      {/* Week selector */}
      <div className="px-5 mb-5">
        <div className="flex items-center justify-between bg-card rounded-2xl p-3 border border-border/50">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setWeekOffset(w => w + 1)}
            className="w-10 h-10 rounded-xl"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="text-center">
            <p className="font-semibold text-base text-foreground">{getWeekLabel()}</p>
            {weekOffset === 0 && <p className="text-xs text-mint font-semibold">This Week</p>}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setWeekOffset(w => Math.max(0, w - 1))}
            disabled={weekOffset === 0}
            className="w-10 h-10 rounded-xl"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-3">
        <ReportMetricCard
          label="Total Doses"
          value={metrics.totalScheduled}
          icon={Calendar}
          color="sky"
        />
        <ReportMetricCard
          label="Taken On Time"
          value={metrics.taken}
          icon={CheckCircle}
          color="success"
        />
        <ReportMetricCard
          label="Missed"
          value={metrics.missed}
          icon={XCircle}
          color="danger"
        />
        <ReportMetricCard
          label="Adherence"
          value={`${metrics.adherence}%`}
          icon={TrendingUp}
          color={metrics.adherence >= 80 ? 'mint' : metrics.adherence >= 60 ? 'warning' : 'danger'}
        />
      </div>

      {/* Streak */}
      <div className="px-5 mb-5">
        <ReportMetricCard
          label="Current Streak"
          value={`${metrics.streak} days`}
          icon={Flame}
          color="peach"
          subtitle="Consecutive doses taken"
        />
      </div>

      {/* Actions */}
      <div className="px-5 flex gap-3">
        <Button
          onClick={generatePDF}
          disabled={isGeneratingPDF}
          className="flex-1 h-12 rounded-2xl bg-mint hover:bg-mint/90 text-white font-semibold text-base"
        >
          {isGeneratingPDF ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <><Download className="w-5 h-5 mr-2" /> Download Report</>
          )}
        </Button>
        <Button
          onClick={shareReport}
          variant="outline"
          className="flex-1 h-12 rounded-2xl font-semibold text-base border-2"
        >
          <Share2 className="w-5 h-5 mr-2" /> Share
        </Button>
      </div>
    </div>
  );
}
