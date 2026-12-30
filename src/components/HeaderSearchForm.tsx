"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { IconTooltip } from "@/components/IconTooltip";

const STORAGE_KEY = "danida:lastSearchQuery";

type Props = {
  id: string;
  formClassName: string;
  inputClassName: string;
  buttonClassName: string;
  iconSize: number;
};

export function HeaderSearchForm({ id, formClassName, inputClassName, buttonClassName, iconSize }: Props) {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [value, setValue] = useState(urlQuery);

  useEffect(() => {
    if (urlQuery) {
      setValue(urlQuery);
      sessionStorage.setItem(STORAGE_KEY, urlQuery);
    } else {
      setValue(sessionStorage.getItem(STORAGE_KEY) ?? "");
    }
  }, [urlQuery]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value;
    setValue(next);
    if (next) {
      sessionStorage.setItem(STORAGE_KEY, next);
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }

  return (
    <form action="/search" className={formClassName}>
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        type="search"
        name="q"
        value={value}
        onChange={handleChange}
        placeholder="Search products..."
        className={inputClassName}
      />
      <button type="submit" aria-label="Search" className={buttonClassName}>
        <Search size={iconSize} />
        <IconTooltip label="Search" />
      </button>
    </form>
  );
}
