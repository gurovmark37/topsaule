import { CONFIG, directLink, telLink, waLink } from '../config';
import { useLang } from '../lang';
import { CHROME, DAWN } from '../shots';
import { Clip } from './Clip';
import { Btn, Icon, Rise, ext } from './bits';

export function Finale() {
  const { t } = useLang();
  return (
    <>
      <section id="contacts" data-film className="relative flex min-h-[100svh] flex-col justify-end bg-ink">
        <Clip shot={DAWN} className="absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[24%] bg-linear-to-b from-deep to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[78%] bg-linear-to-t from-ink from-12% via-ink/65 via-60% to-transparent" />
        <div className="wrap relative pb-[8svh] pt-[42svh] short:pt-28">
          <Rise>
            <h2 className="display text-[clamp(2.7rem,6.4vw,6.6rem)] !leading-[1]">{t.finale.title.map((l, i) => <span key={i} className="block">{l} </span>)}</h2>
            <div className="mt-10 grid items-end gap-x-16 gap-y-9 max-sm:mt-5 max-sm:gap-y-6 lg:grid-cols-[auto_1fr]">
              <div>
                <p className="max-w-[27rem] text-[1.125rem] leading-[1.5] text-fog/85">{t.finale.text}</p>
                <a href={telLink} className="display mt-5 inline-block whitespace-nowrap text-[clamp(1.9rem,3.3vw,3rem)] tabular-nums hover:text-teal max-sm:mt-4">{CONFIG.phoneShown}</a>
              </div>
              <div className="flex flex-wrap gap-3 max-sm:grid max-sm:grid-cols-2 lg:justify-end">
                <Btn href={waLink(t.msg.hello)} {...ext} className="btn-main max-sm:col-span-2"><Icon name="wa" />{t.finale.wa}</Btn>
                <Btn href={directLink} {...ext} className="btn-line"><Icon name="ig" /><span className="sm:hidden">Direct</span><span className="max-sm:hidden">{t.finale.direct}</span></Btn>
                <Btn href={telLink} className="btn-line sm:hidden"><Icon name="phone" />{t.finale.call}</Btn>
              </div>
            </div>
          </Rise>
        </div>
      </section>
      <footer data-film className="relative bg-ink">
        <Clip shot={CHROME} focus="50% 50%" className="relative aspect-[720/620] w-full after:absolute after:inset-x-0 after:bottom-0 after:h-24 after:bg-linear-to-t after:from-ink after:to-transparent sm:aspect-[1600/760] sm:max-h-[90svh]" />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-ink to-transparent" />
        <div className="wrap relative flex flex-wrap items-center justify-between gap-x-8 gap-y-1 pb-8 pt-6 text-[.95rem] text-mist">
          <span>© {new Date().getFullYear()} TOP SAULE Express Air Cargo</span>
          <a href={`https://www.instagram.com/${CONFIG.instagram}/`} {...ext} className="py-2 hover:text-fog">Instagram @{CONFIG.instagram}</a>
          <span className="w-full text-[.85rem] text-haze">{t.finale.maps}: <a href="https://www.solarsystemscope.com/textures/" {...ext} className="underline underline-offset-2 hover:text-fog">Solar System Scope</a>, CC BY 4.0</span>
        </div>
      </footer>
    </>
  );
}
