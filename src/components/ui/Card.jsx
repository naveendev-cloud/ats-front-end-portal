/**
 * Container Card component with crisp hairline border and micro-elevation
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 * @param {boolean} [props.hover]
 */
export default function Card({ children, className = "", hover = false, ...props }) {
  const hoverClass = hover
    ? "hover:border-slate-300 hover:shadow-sm transition-[border-color,box-shadow] duration-150"
    : "";

  return (
    <div
      className={`rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
