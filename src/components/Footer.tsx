interface FooterProps {
  facebookUrl: string;
}

export function Footer({ facebookUrl }: FooterProps) {
  const cleanFacebookUrl = (facebookUrl || '').trim();

  return (
    <footer className="mt-14 bg-[#073D35] text-white/90 border-t-4 border-[#E8BF65]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 text-[13px] sm:text-[14px] leading-relaxed">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="space-y-1.5">
            <p className="text-base font-bold text-[#E8BF65]">
              ยุวชนประชาธิปไตย ภาคกลาง
            </p>
            <p className="text-white/85">
              ๑๑๑๑ ถ.สามเสน แขวงถนน นครไชยศรี เขตดุสิต กรุงเทพฯ ๑๐๓๐๐
            </p>
            <p>
              โทรศัพท์:{' '}
              <a
                href="tel:0639749693"
                className="font-medium text-white underline decoration-white/40 underline-offset-2 hover:text-[#E8BF65] hover:decoration-[#E8BF65]"
              >
                063-9749693
              </a>
            </p>
            <p>
              อีเมล:{' '}
              <a
                href="mailto:centraldyouth@gmail.com"
                className="font-medium text-white underline decoration-white/40 underline-offset-2 hover:text-[#E8BF65] hover:decoration-[#E8BF65] break-all"
              >
                centraldyouth@gmail.com
              </a>
            </p>
          </div>

          <div className="space-y-1.5 md:text-right">
            <p>
              <span className="font-semibold text-[#E8BF65]">FACEBOOK :: </span>
              {cleanFacebookUrl ? (
                <a
                  href={cleanFacebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline decoration-white/40 underline-offset-2 hover:text-[#E8BF65] hover:decoration-[#E8BF65]"
                >
                  ยุวชนประชาธิปไตย ภาคกลาง Central Democratic Youth
                </a>
              ) : (
                <span className="text-white/90">
                  ยุวชนประชาธิปไตย ภาคกลาง Central Democratic Youth
                </span>
              )}
            </p>
            <p>
              <span className="font-semibold text-[#E8BF65]">INSTAGRAM :: </span>
              <a
                href="https://www.instagram.com/centraldyouth.official/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline decoration-white/40 underline-offset-2 hover:text-[#E8BF65] hover:decoration-[#E8BF65]"
              >
                @centraldyouth.official
              </a>
            </p>
            <p>
              <span className="font-semibold text-[#E8BF65]">TIKTOK :: </span>
              <a
                href="https://www.tiktok.com/@central_dyouth"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline decoration-white/40 underline-offset-2 hover:text-[#E8BF65] hover:decoration-[#E8BF65]"
              >
                @central_dyouth
              </a>
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/15 text-center text-xs sm:text-[13px] text-white/80">
          พัฒนาระบบโดย กลุ่มงานกราฟิกดีไซน์ และเทคโนโลยีสารสนเทศ ยุวชนประชาธิปไตย ภาคกลาง
        </div>
      </div>
    </footer>
  );
}
