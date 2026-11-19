/**
 * Container Card component
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 */
export default function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`rounded-xl border border-surface-200 bg-white p-5 shadow-sm transition-shadow ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
