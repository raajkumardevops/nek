import { useCallback, useRef, useState } from 'react';
import { HOME_FAQS } from '@/features/home/data/homeContent';

function ToggleIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 sm:h-9 sm:w-9 ${
        isOpen
          ? 'border-[#B28A55]/45 bg-[#FFFDF9]/80 text-[#302B27]'
          : 'border-[#E5DED5] bg-transparent text-[#897B75] group-hover:border-[#B28A55]/50 group-hover:text-[#302B27]'
      }`}
    >
      {/* Horizontal bar (always visible for both plus and minus) */}
      <span className="block h-[1.25px] w-3.5 rounded-full bg-current" />
      {/* Vertical bar (collapses smoothly when expanded to form minus) */}
      <span
        className={`absolute block h-3.5 w-[1.25px] rounded-full bg-current transition-[transform,opacity] duration-250 ease-out ${
          isOpen ? 'rotate-90 scale-y-0 opacity-0' : 'rotate-0 scale-y-100 opacity-100'
        }`}
      />
    </span>
  );
}

/**
 * Editorial FAQ accordion section on Warm Ivory (#F7F3ED), replacing Why Choose NEK.
 * Ends naturally immediately after the fifth FAQ item and its final divider.
 */
export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>(HOME_FAQS[0]?.id ?? null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleToggle = useCallback((id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      const lastIndex = HOME_FAQS.length - 1;
      let targetIndex: number | null = null;

      if (e.key === 'ArrowDown') {
        targetIndex = index === lastIndex ? 0 : index + 1;
      } else if (e.key === 'ArrowUp') {
        targetIndex = index === 0 ? lastIndex : index - 1;
      } else if (e.key === 'Home') {
        targetIndex = 0;
      } else if (e.key === 'End') {
        targetIndex = lastIndex;
      }

      if (targetIndex !== null) {
        e.preventDefault();
        buttonRefs.current[targetIndex]?.focus();
      }
    },
    []
  );

  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-border-subtle bg-[#F7F3ED] py-16 text-[#302B27] sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[820px] px-5 sm:px-8 lg:px-6">
        {/* Centered Editorial Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-6 bg-[#B28A55]/70" aria-hidden="true" />
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B28A55]">
              A Little More About NEK
            </p>
            <span className="h-px w-6 bg-[#B28A55]/70" aria-hidden="true" />
          </div>

          <h2
            id="faq-heading"
            className="mt-4 font-heading text-[2.25rem] font-medium leading-[1.08] tracking-[-0.015em] text-[#302B27] sm:text-[2.9rem] lg:text-[3.25rem]"
          >
            Questions, Answered.
          </h2>

          <p className="mx-auto mt-3.5 max-w-[44ch] font-body text-sm font-normal leading-relaxed text-[#897B75] sm:text-[0.95rem]">
            Everything you need to know before choosing your keepsake.
          </p>
        </div>

        {/* Single-Open Accordion (ends cleanly after the 5th item and final divider) */}
        <div className="mt-11 border-t border-[#E5DED5] sm:mt-14">
          {HOME_FAQS.map((item, index) => {
            const isOpen = openId === item.id;
            const num = String(index + 1).padStart(2, '0');
            const buttonId = `faq-trigger-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className={`border-b border-[#E5DED5] transition-colors duration-300 ${
                  isOpen ? 'bg-[#EBD9D7]/60' : 'bg-transparent hover:bg-[#EBD9D7]/22'
                }`}
              >
                <h3 className="m-0">
                  <button
                    ref={(el) => {
                      buttonRefs.current[index] = el;
                    }}
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(item.id)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="group flex min-h-14 w-full cursor-pointer items-center gap-4 px-3 py-5 text-left outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#B28A55] sm:gap-6 sm:px-5 sm:py-6"
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 shrink-0 font-body text-xs font-semibold tabular-nums tracking-[0.12em] text-[#B28A55] sm:text-[13px]"
                    >
                      {num}
                    </span>

                    <span className="min-w-0 flex-1 font-heading text-[1.35rem] font-medium leading-[1.22] text-[#302B27] sm:text-[1.6rem]">
                      {item.question}
                    </span>

                    <ToggleIcon isOpen={isOpen} />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-6 pl-[calc(0.75rem+1.75rem+1rem)] pr-10 font-body text-sm font-normal leading-[1.7] text-[#897B75] sm:pb-7 sm:pl-[calc(1.25rem+1.75rem+1.5rem)] sm:pr-14 sm:text-[0.95rem]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
