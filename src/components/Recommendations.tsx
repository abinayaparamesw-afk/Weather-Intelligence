import { WeatherRecommendation } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface RecommendationsProps {
  recommendations: WeatherRecommendation[];
}

export function Recommendations({ recommendations }: RecommendationsProps) {
  const getCardStyles = (type: WeatherRecommendation['type']) => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-rose-50/70 dark:bg-rose-950/20',
          border: 'border-rose-100 dark:border-rose-900/30',
          text: 'text-rose-800 dark:text-rose-300',
          iconColor: 'text-rose-500 dark:text-rose-400',
          badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
        };
      case 'warning':
        return {
          bg: 'bg-amber-50/70 dark:bg-amber-950/20',
          border: 'border-amber-100 dark:border-amber-900/30',
          text: 'text-amber-800 dark:text-amber-300',
          iconColor: 'text-amber-600 dark:text-amber-400',
          badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
        };
      case 'success':
        return {
          bg: 'bg-emerald-50/70 dark:bg-emerald-950/20',
          border: 'border-emerald-100 dark:border-emerald-900/30',
          text: 'text-emerald-800 dark:text-emerald-300',
          iconColor: 'text-emerald-500 dark:text-emerald-400',
          badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
        };
      case 'info':
      default:
        return {
          bg: 'bg-sky-50/70 dark:bg-sky-950/20',
          border: 'border-sky-100 dark:border-sky-900/30',
          text: 'text-sky-800 dark:text-sky-300',
          iconColor: 'text-sky-500 dark:text-sky-400',
          badge: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
        };
    }
  };

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-100 dark:border-slate-800/80 p-5 md:p-6 rounded-3xl shadow-sm h-full" id="recommendations-box">
      <div className="mb-5">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
          Smart Insights & Tips
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Personalized advice based on current conditions and 24h outlook
        </p>
      </div>

      <div className="space-y-3.5" id="recommendations-list">
        {recommendations.map((rec, idx) => {
          const styles = getCardStyles(rec.type);
          return (
            <div
              key={idx}
              className={`flex items-start gap-4 p-4 rounded-2xl border ${styles.bg} ${styles.border} transition-all duration-300 hover:-translate-y-0.5 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.02)]`}
              id={`rec-item-${idx}`}
            >
              <div className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800/50 shadow-sm ${styles.iconColor} shrink-0`}>
                <WeatherIcon name={rec.iconName} size={20} />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className={`text-sm font-semibold leading-snug ${styles.text}`}>
                    {rec.title}
                  </h4>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${styles.badge}`}>
                    {rec.type.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 font-sans">
                  {rec.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
