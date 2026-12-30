import { siteConfig } from "@/lib/site-config";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">About Us</h1>
      <div className="mt-4 space-y-4 text-gray-700">
        <p>
          {siteConfig.name} is your sourcing partner in China, helping businesses around the world
          find and import quality products — from vehicles and furniture to construction materials,
          machinery and clothing.
        </p>
        <p>
          We work with verified suppliers, inspect products before they ship, and handle export and
          worldwide delivery, so you can source with confidence without having to be on the ground
          yourself.
        </p>
        <p>
          Whatever you&apos;re looking for, tell us your requirements and we&apos;ll find, quote and
          deliver it for you.
        </p>
      </div>
    </div>
  );
}
