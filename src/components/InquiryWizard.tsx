"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { FileInput } from "@/components/FileInput";

type Category = { id: string; name: string; slug: string };

type QuickField = { key: string; label: string; placeholder?: string };

const QUICK_FIELDS: Record<string, QuickField[]> = {
  "danida-auto": [
    { key: "compatibility", label: "Compatibility", placeholder: "e.g. fits 2020-2023 models" },
    { key: "partNumber", label: "Part number" },
    { key: "vehicleMake", label: "Vehicle make" },
    { key: "vehicleModel", label: "Vehicle model" },
    { key: "vehicleYear", label: "Vehicle year" },
  ],
  "home-furniture": [
    { key: "dimensions", label: "Dimensions", placeholder: "L x W x H (cm)" },
    { key: "material", label: "Material" },
  ],
  "construction-materials": [
    { key: "grade", label: "Grade" },
    { key: "unit", label: "Unit", placeholder: "e.g. per ton, per sheet" },
  ],
  "clothing-fashion": [
    { key: "size", label: "Size" },
    { key: "color", label: "Color" },
    { key: "material", label: "Material" },
  ],
};

const STEP_LABELS = ["Category", "Details", "Contact"];

type Props = {
  categories: Category[];
  cartCategoryId: string | null;
  isGuest: boolean;
  action: (formData: FormData) => void;
};

export function InquiryWizard({ categories, cartCategoryId, isGuest, action }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [categoryId, setCategoryId] = useState(cartCategoryId ?? "");
  const [quantity, setQuantity] = useState("1");
  const [quick, setQuick] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestWhatsapp, setGuestWhatsapp] = useState("");
  const [company, setCompany] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryCountry, setDeliveryCountry] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [stepError, setStepError] = useState("");

  const category = categories.find((c) => c.id === categoryId);
  const fields = category ? QUICK_FIELDS[category.slug] ?? [] : [];
  const isGenericCategory = Boolean(category) && fields.length === 0;

  function touch(name: string) {
    setTouched((t) => ({ ...t, [name]: true }));
  }

  function goNext() {
    if (step === 1) {
      if (!categoryId) {
        setStepError("Please select a category to continue.");
        setTouched((t) => ({ ...t, categoryId: true }));
        return;
      }
    }
    setStepError("");
    setStep((s) => (s === 1 ? 2 : s === 2 ? 3 : s));
  }

  function goBack() {
    setStepError("");
    setStep((s) => (s === 3 ? 2 : s === 2 ? 1 : s));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const missing: string[] = [];
    if (isGuest && !guestName.trim()) missing.push("guestName");
    if (isGuest && !guestEmail.trim() && !guestWhatsapp.trim()) missing.push("guestEmail", "guestWhatsapp");
    if (!deliveryCity.trim()) missing.push("deliveryCity");
    if (!deliveryCountry.trim()) missing.push("deliveryCountry");

    if (missing.length > 0) {
      e.preventDefault();
      setTouched((t) => {
        const next = { ...t };
        for (const key of missing) next[key] = true;
        return next;
      });
      setStepError("Please fill in the required fields below.");
    }
  }

  const inputClass =
    "mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";
  const errorInputClass = "border-red-400 focus:border-red-400 focus:ring-red-400";

  return (
    <form
      action={action}
      onSubmit={handleSubmit}
      className="mt-6 space-y-5 rounded-xl border border-black/10 bg-white p-6"
    >
      {/* Progress indicator */}
      <ol className="flex items-center gap-2" aria-label="Inquiry steps">
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as 1 | 2 | 3;
          const state = n === step ? "current" : n < step ? "done" : "upcoming";
          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  state === "done"
                    ? "bg-accent text-white"
                    : state === "current"
                      ? "border-2 border-accent text-accent-dark"
                      : "border border-gray-300 text-gray-400"
                }`}
              >
                {n}
              </span>
              <span className={`text-xs font-medium ${state === "upcoming" ? "text-gray-400" : "text-gray-700"}`}>
                {label}
              </span>
              {i < STEP_LABELS.length - 1 && <span className="h-px flex-1 bg-gray-200" />}
            </li>
          );
        })}
      </ol>

      {stepError && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{stepError}</p>
      )}

      {/* Step 1: Category */}
      <div className={step === 1 ? "space-y-3" : "hidden"}>
        {cartCategoryId && (
          <p className="text-xs text-gray-400">We&apos;ve pre-selected a category based on items in your cart.</p>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Product Category <span className="text-red-500">*</span>
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCategoryId(c.id);
                  setQuick({});
                  touch("categoryId");
                }}
                aria-pressed={categoryId === c.id}
                className={`rounded-md border px-3 py-2 text-left text-sm font-medium transition ${
                  categoryId === c.id
                    ? "border-brand-dark bg-brand-dark text-white"
                    : "border-gray-300 text-gray-700 hover:border-brand-dark"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
          {touched.categoryId && !categoryId && <p className="mt-1 text-xs text-red-600">Please select a category.</p>}
        </div>
        <input type="hidden" name="categoryId" value={categoryId} />
      </div>

      {/* Step 2: Category-specific quick fields */}
      <div className={step === 2 ? "space-y-3" : "hidden"}>
        {fields.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-700">{f.label}</label>
                <input
                  type="text"
                  name={f.key}
                  value={quick[f.key] ?? ""}
                  onChange={(e) => setQuick((q) => ({ ...q, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        ) : (
          category && (
            <p className="text-xs text-gray-400">
              No extra specs needed for {category.name} — just quantity and any notes below.
            </p>
          )
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">Quantity</label>
          <input
            type="number"
            name="quantity"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className={`${inputClass} max-w-[8rem]`}
          />
        </div>

        {isGenericCategory && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Tell us what you need</label>
            <textarea
              name="message"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Product details, quantity, specifications..."
              className={inputClass}
            />
          </div>
        )}
      </div>

      {/* Step 3: Contact details */}
      <div className={step === 3 ? "space-y-3" : "hidden"}>
        {isGuest && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="guestName">
                Your name <span className="text-red-500">*</span>
              </label>
              <input
                id="guestName"
                name="guestName"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                onBlur={() => touch("guestName")}
                placeholder="Jane Doe"
                className={`${inputClass} ${touched.guestName && !guestName.trim() ? errorInputClass : ""}`}
              />
              {touched.guestName && !guestName.trim() && (
                <p className="mt-1 text-xs text-red-600">Please enter your name.</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="guestEmail">
                Email
              </label>
              <input
                id="guestEmail"
                name="guestEmail"
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                onBlur={() => touch("guestEmail")}
                placeholder="jane@example.com"
                className={`${inputClass} ${
                  touched.guestEmail && !guestEmail.trim() && !guestWhatsapp.trim() ? errorInputClass : ""
                }`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700" htmlFor="guestWhatsapp">
                WhatsApp number
              </label>
              <input
                id="guestWhatsapp"
                name="guestWhatsapp"
                type="tel"
                value={guestWhatsapp}
                onChange={(e) => setGuestWhatsapp(e.target.value)}
                onBlur={() => touch("guestWhatsapp")}
                placeholder="+1 555 123 4567"
                className={`${inputClass} ${
                  touched.guestWhatsapp && !guestEmail.trim() && !guestWhatsapp.trim() ? errorInputClass : ""
                }`}
              />
              {touched.guestEmail && touched.guestWhatsapp && !guestEmail.trim() && !guestWhatsapp.trim() && (
                <p className="mt-1 text-xs text-red-600">Provide an email or a WhatsApp number.</p>
              )}
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="company">
              Company (optional)
            </label>
            <input
              id="company"
              name="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="targetDate">
              Target date (optional)
            </label>
            <input
              id="targetDate"
              name="targetDate"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="deliveryCity">
              Delivery city <span className="text-red-500">*</span>
            </label>
            <input
              id="deliveryCity"
              name="deliveryCity"
              type="text"
              value={deliveryCity}
              onChange={(e) => setDeliveryCity(e.target.value)}
              onBlur={() => touch("deliveryCity")}
              className={`${inputClass} ${touched.deliveryCity && !deliveryCity.trim() ? errorInputClass : ""}`}
            />
            {touched.deliveryCity && !deliveryCity.trim() && (
              <p className="mt-1 text-xs text-red-600">Please enter a delivery city.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="deliveryCountry">
              Delivery country <span className="text-red-500">*</span>
            </label>
            <input
              id="deliveryCountry"
              name="deliveryCountry"
              type="text"
              value={deliveryCountry}
              onChange={(e) => setDeliveryCountry(e.target.value)}
              onBlur={() => touch("deliveryCountry")}
              className={`${inputClass} ${touched.deliveryCountry && !deliveryCountry.trim() ? errorInputClass : ""}`}
            />
            {touched.deliveryCountry && !deliveryCountry.trim() && (
              <p className="mt-1 text-xs text-red-600">Please enter a delivery country.</p>
            )}
          </div>
        </div>

        {!isGenericCategory && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Customization notes (optional)</label>
            <textarea
              name="message"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything else we should know?"
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 hover:border-accent">
            <ImagePlus size={22} className="text-gray-400" />
            <span>Upload Images (Optional)</span>
            <span className="text-xs text-gray-400">JPG, PNG or PDF (Max 4MB in total)</span>
            <FileInput name="attachments" accept="image/*,application/pdf" multiple className="hidden" />
          </label>
        </div>

        <p className="text-xs text-gray-400">
          We only use these details to prepare your quote — they&apos;re never shared with other suppliers.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2">
        {step > 1 ? (
          <button
            type="button"
            onClick={goBack}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back
          </button>
        ) : (
          <span />
        )}
        {step < 3 ? (
          <button
            key="next"
            type="button"
            onClick={goNext}
            className="rounded-md bg-brand-dark px-5 py-2 text-sm font-semibold text-white hover:bg-brand"
          >
            Next
          </button>
        ) : (
          <button
            key="submit"
            type="submit"
            className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
          >
            Request my quote
          </button>
        )}
      </div>
    </form>
  );
}
