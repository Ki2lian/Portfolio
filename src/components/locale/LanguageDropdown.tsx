"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useHasMounted } from "@/hooks/useHasMounted";
import { setLocaleAction } from "@/i18n/actions";
import { getLocaleOptions } from "@/lib/utils";

export const LanguageDropdown = () => {
    const t = useTranslations("locale");
    const localeOptions = getLocaleOptions();

    const mounted = useHasMounted();
    const locale = useLocale();
    const router = useRouter();
    const currentLocale = localeOptions.find(option => option.value === locale);

    // The address has no language: the choice is the cookie the middleware reads, then the page is rendered again.
    const handleLanguageChange = async (newLanguage: string) => {
        if (await setLocaleAction(newLanguage)) router.refresh();
    };

    if (!mounted) {
        return (
            <Skeleton className="rounded-full size-9" />
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost">
                    {currentLocale?.flag ? <Image alt={ currentLocale.label } className="w-[24px] h-[16px]" height={ 16 } src={ currentLocale.flag } width={ 24 } /> : currentLocale?.label}
                    <span className="sr-only">{t("sr_only")}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-w-[250px]">
                <DropdownMenuLabel>{t("applicationLanguage")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="font-normal">{t("setting_applies_to_this_browser_only")}</DropdownMenuLabel>
                <DropdownMenuRadioGroup onValueChange={ handleLanguageChange } value={ locale }>
                    {localeOptions.map((option) => (
                        <DropdownMenuRadioItem key={ option.value } value={ option.value }>
                            {option.label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};