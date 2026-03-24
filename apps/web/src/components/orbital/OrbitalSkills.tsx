interface Props {
  photoSrc: string;
  photoAlt: string;
}

export function OrbitalSkills({ photoSrc, photoAlt }: Props) {

  return (
    <div className="relative flex w-full max-w-[420px] flex-col items-center">
      {/* Gradient mesh background */}
      <div
        className="absolute -inset-8 -z-10 rounded-full opacity-40 blur-3xl"
        style={{
          background: 'radial-gradient(ellipse at 50% 30%, rgba(139,61,184,0.4) 0%, rgba(195,32,93,0.2) 40%, transparent 70%)',
        }}
      />

      {/* Photo with gradient border ring - static, no animation; full image visible */}
      <div
        className="relative rounded-full p-[3px]"
        style={{
          background: 'linear-gradient(135deg, #4c1a88 0%, #c3205d 50%, #4c1a88 100%)',
          boxShadow: '0 0 40px rgba(139,61,184,0.4), 0 0 80px rgba(195,32,93,0.2)',
        }}
      >
        <div className="flex h-64 w-64 items-center justify-center overflow-hidden rounded-full bg-slate-900 sm:h-72 sm:w-72">
          <img
            src={photoSrc}
            alt={photoAlt}
            className="h-full w-full object-contain"
          />
        </div>
      </div>

    </div>
  );
}
