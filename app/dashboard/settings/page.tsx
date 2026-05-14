import ThemeToggle from "@/components/ThemeToggle";

export default function SettingsPage() {
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <p className="text-gray-600 dark:text-gray-300">
        Choose your preferred theme mode:
      </p>
      <ThemeToggle />
    </div>
  );
}
