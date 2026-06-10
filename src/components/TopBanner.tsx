import { useUi } from "@/components/site/UiContext";

const TopBanner = () => {
  const { lang } = useUi();
  return (
    <div className="bg-primary text-primary-foreground text-center text-xs sm:text-sm py-2 font-medium tracking-wide">
      {lang === "bn" ? (
        <>সারা দেশে হোম ডেলিভারি <span className="font-bold">ফ্রি</span></>
      ) : (
        <>Free home delivery <span className="font-bold">all over Bangladesh</span></>
      )}
    </div>
  );
};

export default TopBanner;
