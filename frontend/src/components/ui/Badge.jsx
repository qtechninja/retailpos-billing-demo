export default function Badge({ children, variant = 'primary', className = '' }) {
  const variantClass = `badge-${variant}`;
  return (
    <span className={`${variantClass} ${className}`}>
      {children}
    </span>
  );
}
