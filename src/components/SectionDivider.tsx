export default function SectionDivider() {
  return (
    <div className="flex justify-center py-4">
      <div className="flex items-center gap-3">
        <div className="w-16 h-px bg-gradient-to-r from-transparent to-primary/50" />
        <div className="w-2 h-2 rounded-full bg-primary/50" />
        <div className="w-16 h-px bg-gradient-to-l from-transparent to-primary/50" />
      </div>
    </div>
  );
}
