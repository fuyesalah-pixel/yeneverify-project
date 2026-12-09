import { BankBadge } from '@/components/ui';
import { banks } from '@/lib/content';

export function BankMarquee({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${dark ? 'text-white' : ''}`}>
      <div className="mask-fade-x flex w-max animate-marquee items-center hover:[animation-play-state:paused]">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center gap-8 px-4 sm:gap-12" aria-hidden={group === 1}>
            {banks.map((bank) => (
              <span key={`${group}-${bank.code}`} className="flex items-center gap-3">
                <BankBadge bank={bank} />
                <span className={`h-1 w-1 rounded-full ${dark ? 'bg-white/20' : 'bg-line'}`} aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
