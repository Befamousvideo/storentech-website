import { site } from "@/lib/site";

export function BrandLogo({ markOnly = false }: { markOnly?: boolean }) {
  return (
    <>
      <img
        className="logo-mark"
        src={site.brand.mark}
        alt=""
        width={512}
        height={512}
      />
      {markOnly ? null : (
        <>
          <span className="logo-word">{site.shortName}</span>
          <span className="logo-ai">AI</span>
        </>
      )}
    </>
  );
}
