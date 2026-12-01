/**
 * Full-height photograph with a deep-teal fade and content anchored to the bottom.
 * `overlay` renders floating content (e.g. the queue ticket) above the headline.
 */
export function AuthPhotoPanel({ image, imageAlt, imagePosition = 'center', title, description, overlay, children }) {
  return (
    <div className="relative flex h-full flex-col justify-end overflow-hidden rounded-[28px] bg-primary-900">
      <img
        src={image}
        alt={imageAlt}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: imagePosition }}
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/55 to-primary-900/0"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-8 p-10 xl:p-12">
        {overlay}
        <div className="max-w-md">
          <h2 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-white xl:text-[36px]">
            {title}
          </h2>
          {description && (
            <p className="mt-3 text-[15px] leading-relaxed text-primary-100/85">{description}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
