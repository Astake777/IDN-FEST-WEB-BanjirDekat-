export default function PesanSalah({ children }) {
  return children ? <p className="field-error">{children}</p> : null
}
