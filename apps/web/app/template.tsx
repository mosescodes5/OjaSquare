// Re-mounts on every navigation, giving a soft fade between pages (opacity only, so fixed bars are unaffected).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-in">{children}</div>;
}
