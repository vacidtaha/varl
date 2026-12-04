import { Newspaper } from "@phosphor-icons/react/dist/ssr";

// Newsroom simgesi: sitedeki uygulama simgesi dili (Technology/Work) — renkli yuvarlatılmış kare, içinde beyaz dolu glif
export default function NewsroomIcon() {
  return (
    <span
      aria-hidden="true"
      className="flex h-[64px] w-[64px] items-center justify-center rounded-[16px] text-white"
      style={{
        background:
          "linear-gradient(to bottom, color-mix(in srgb, #ff2f6a 78%, white), #ff0a54)",
      }}
    >
      <Newspaper weight="fill" size={38} />
    </span>
  );
}
