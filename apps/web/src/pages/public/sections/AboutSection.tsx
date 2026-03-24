import { FadeIn } from '../../../components/animations';

interface Props {
  bio?: string | null;
  fullName?: string | null;
  aboutImageUrl?: string | null;
}

export function AboutSection({ bio, fullName, aboutImageUrl }: Props) {
  return (
    <section id="about" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
        {aboutImageUrl && (
          <FadeIn>
            <div className="relative mx-auto max-w-md">
              <img
                src={aboutImageUrl}
                alt={fullName || 'About'}
                className="rounded-xl object-cover shadow-lg"
              />
            </div>
          </FadeIn>
        )}
        <div className="mt-8 lg:mt-0">
          <FadeIn delay={0.1}>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              About {fullName || 'Me'}
            </h2>
            {bio && (
              <p className="mt-4 text-slate-300 leading-relaxed">{bio}</p>
            )}
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
