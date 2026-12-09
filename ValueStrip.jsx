import Reveal from './Reveal.jsx';
import { LuBadgeCheck, LuSparkles, LuZap } from 'react-icons/lu';

const PILLARS = [
  { Icon: LuSparkles, title: 'Curated electronics', text: 'Phones, laptops, audio, wearables and gaming gear, chosen for quality.' },
  { Icon: LuBadgeCheck, title: 'Clear pricing in USD', text: 'Every price is shown in US dollars before you add to your basket.' },
  { Icon: LuZap, title: 'Simple checkout', text: 'Review your order summary, then confirm your delivery details.' },
];

export default function ValueStrip() {
  return (
    <section aria-label="Why Lumira" className="bg-white border-t border-slate-200/80 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PILLARS.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 120} className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 text-lumiraBlue flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
