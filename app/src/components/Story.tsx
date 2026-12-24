import { type RouteKey, waLink } from '../config';
import { useLang } from '../lang';
import { ALA, HERO, MOW } from '../shots';
import { Clip } from './Clip';
import { Btn, Icon, Rise, ext } from './bits';

export function Story({ onPick }: { onPick: (r: RouteKey) => void }) {
  const { t } = useLang();
  return (
    <>
      <section id="story" data-film className="relative flex min-h-[100svh] flex-col justify-end bg-ink">
        <Clip shot={HERO} first className="absolute inset-0" />
        {/* keeps type readable over city lights and the sunrise */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[66%] bg-linear-to-t from-ink from-5% via-ink/60 via-50% to-transparent" />
        <div className="wrap relative pb-[7svh] pt-28 short:pb-[5svh] short:pt-20">
          <h1 key={t.hero.title[0]} className="display rise text-[clamp(2rem,min(9.9vw,11svh),3rem)] lg:text-[clamp(2.9rem,min(4.9vw,10.5svh),5.8rem)] short:!text-[8.4svh]">
            {t.hero.title.map((l, i) => <span key={l} className="block"><span className="mask"><span className="w">{l}</span></span>{i < 2 ? ' ' : ''}</span>)}
          </h1>
          <p className="mt-5 max-w-[25rem] text-[1.125rem] leading-[1.5] text-fog/85 max-[379px]:mt-3 max-[379px]:text-[1.05rem] short:mt-2 short:max-w-[34rem] short:!text-[.95rem]">{t.hero.sub}</p>
          <div className="mt-7 flex flex-wrap gap-3 max-[379px]:mt-5 short:mt-3">
            <Btn href="#calc" className="btn-main max-sm:grow">{t.hero.calc}</Btn>
            <Btn href={waLink(t.msg.hello)} {...ext} aria-label={t.finale.wa} className="btn-line min-[380px]:max-sm:grow max-[379px]:w-14 max-[379px]:!px-0"><Icon name="wa" /><span className="max-[379px]:hidden">{t.hero.wa}</span></Btn>
          </div>
        </div>
      </section>
      {(['ala', 'mow'] as const).map((r) => (
        <section key={r} data-film className="relative flex min-h-[100svh] flex-col justify-end bg-ink max-lg:min-h-[92svh] short:min-h-[100svh]">
          <Clip shot={r === 'ala' ? ALA : MOW} focus={r === 'ala' ? '66% 50%' : '34% 50%'} className="absolute inset-0" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-ink to-transparent" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-ink to-transparent" />
          <div className="wrap relative flex pb-[7svh] pt-28 short:pb-[5svh]">
            <Rise className={`glass w-full p-6 sm:w-auto sm:min-w-[26rem] sm:p-8 ${r === 'mow' ? 'lg:ml-auto' : ''}`}>
              <h2 className="text-[clamp(1.1rem,1.5vw,1.3rem)] font-medium">{t.leg[r].name}</h2>
              <p className="display mt-3 whitespace-nowrap text-[clamp(4.2rem,min(10vw,22svh),9.5rem)] !leading-[.95] !tracking-[-.032em]">
                {t.days[r]}<span className="ml-[.32em] text-[.3em] !tracking-[-.025em]">{t.days.unit}</span>
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
                <p className="text-[1.0625rem] text-fog/85">{t.leg[r].text}</p>
                <Btn href="#calc" className="btn-line max-sm:w-full" onClick={() => onPick(r)}>{t.leg[r].cta}</Btn>
              </div>
            </Rise>
          </div>
        </section>
      ))}
    </>
  );
}
