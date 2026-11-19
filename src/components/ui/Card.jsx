/**
 * Container Card component matching Suffescom ATS UI Designs
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 */
export default function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`rounded-xl border border-border bg-white p-5 transition-shadow ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
