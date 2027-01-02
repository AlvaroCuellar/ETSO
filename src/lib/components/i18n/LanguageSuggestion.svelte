<script lang="ts">
 import { page } from '$app/state';
 import Languages from 'lucide-svelte/icons/languages';
 import { getLocaleTextDirection, localizePath, type Locale } from '$lib/i18n';

 let { preferred, dismiss }: { preferred: Locale; dismiss: () => void } = $props();
 const copy = {
  es: { question:'¿Prefieres usar la interfaz en español?', change:'Cambiar a español', keep:'Mantener el idioma actual' },
  en: { question:'Would you like to use the interface in English?', change:'Switch to English', keep:'Keep the current language' },
  fr: { question:'Préférez-vous utiliser l’interface en français ?', change:'Passer en français', keep:'Garder la langue actuelle' },
  pt: { question:'Prefere usar a interface em português?', change:'Mudar para português', keep:'Manter o idioma atual' },
  it: { question:'Preferisci usare l’interfaccia in italiano?', change:'Passa all’italiano', keep:'Mantieni la lingua attuale' },
  de: { question:'Möchten Sie die Benutzeroberfläche auf Deutsch verwenden?', change:'Zu Deutsch wechseln', keep:'Aktuelle Sprache beibehalten' },
  zh: { question:'要切换到中文界面吗？', change:'切换到中文', keep:'保留当前语言' },
  ja: { question:'表示言語を日本語に切り替えますか？', change:'日本語に切り替える', keep:'現在の言語を使う' },
  ko: { question:'화면 언어를 한국어로 바꾸시겠습니까?', change:'한국어로 전환', keep:'현재 언어 유지' },
  ru: { question:'Переключить интерфейс на русский язык?', change:'Перейти на русский', keep:'Сохранить текущий язык' },
  ar: { question:'هل تفضّل استخدام الواجهة باللغة العربية؟', change:'التبديل إلى العربية', keep:'الإبقاء على اللغة الحالية' }
 };
 const target = $derived(localizePath(`${page.url.pathname}${page.url.search}${page.url.hash}`, preferred));
</script>

 <aside data-language-suggestion data-i18n-skip lang={preferred} dir={getLocaleTextDirection(preferred)} aria-label={copy[preferred].question} class="border-b border-border-accent-blue bg-surface-accent-blue/60 font-ui">
  <div class="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 sm:px-5 lg:px-8">
   <p class="m-0 flex min-w-0 flex-1 items-center gap-2 text-[0.87rem] leading-relaxed text-brand-blue-dark"><Languages class="h-4 w-4 shrink-0" aria-hidden="true" />{copy[preferred].question}</p>
   <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8rem]">
    <a href={target} data-i18n-preserve-locale data-sveltekit-preload-data="off" onclick={dismiss} class="rounded-md bg-brand-blue px-3 py-2 font-semibold text-white no-underline transition hover:bg-brand-blue-dark hover:text-white hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">{copy[preferred].change}</a>
    <button type="button" class="rounded-md bg-transparent py-2 text-text-soft underline-offset-4 hover:text-brand-blue-dark hover:underline focus-visible:outline-2 focus-visible:outline-brand-blue" onclick={dismiss}>{copy[preferred].keep}</button>
   </div>
  </div>
 </aside>
