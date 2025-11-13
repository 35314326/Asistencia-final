import ThemeToggle from '../ThemeToggle';

export default function ThemeToggleExample() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold">Theme Toggle Example</h1>
        <ThemeToggle />
      </div>
    </div>
  );
}
