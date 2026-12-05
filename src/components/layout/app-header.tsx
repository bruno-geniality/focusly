import { BrandMark } from "@/components/shared/brand-mark";
import { LocaleSwitcher } from "@/features/settings/components/locale-switcher";
import { ThemeSwitcher } from "@/features/settings/components/theme-switcher";
import { Link } from "@/i18n/navigation";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

export function AppHeader({ name, email }: { name: string | null; email: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-6">
      <MobileNav />
      <Link href="/dashboard" className="rounded-md lg:hidden" aria-label="Focusly">
        <BrandMark />
      </Link>
      <div className="ml-auto flex items-center gap-1">
        <LocaleSwitcher />
        <ThemeSwitcher />
        <UserMenu name={name} email={email} />
      </div>
    </header>
  );
}
