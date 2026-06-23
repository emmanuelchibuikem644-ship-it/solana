export default function FormField({ label, error, children }) {
  return (
    <div className="mb-4">
      {label && <label className="block text-xs font-semibold mb-1" style={{ color: '#9090A8' }}>{label}</label>}
      {children}
      {error && <p className="text-xs mt-1" style={{ color: '#EF4444' }}>{error}</p>}
    </div>
  )
}
