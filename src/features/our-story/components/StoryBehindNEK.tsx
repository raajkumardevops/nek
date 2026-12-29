import { useSiteContent } from '@/hooks/useSiteContent';

export function StoryBehindNEK() {
  const { content: story, isLoading } = useSiteContent('our_story');

  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18 lg:py-22">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="flex items-center justify-center rounded-2xl border border-border-subtle bg-ivory-cream p-6 sm:p-10">
            {story.storyImage ? (
              <img
                src={story.storyImage}
                alt="Handcrafted pink and cream crochet bouquet"
                loading="lazy"
                className="max-h-80 w-full object-contain sm:max-h-96"
              />
            ) : (
              <span className="font-heading text-2xl text-warm-taupe">
                NEK Keepsake
              </span>
            )}
          </div>

          <div className="max-w-xl space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
              Meaning Behind NEK
            </p>
            <h2 className="font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
              {story.storyHeading}
            </h2>
            <p className="text-base leading-relaxed text-muted">
              {story.storyParagraph1}
            </p>
            <p className="text-base leading-relaxed text-muted">
              {story.storyParagraph2}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
