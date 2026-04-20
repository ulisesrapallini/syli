interface Props {
  open: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

export function WarningModal({ open, title, message, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h3>{title}</h3>
        <p>{message}</p>
        <button onClick={onClose}>Entendido</button>
      </div>
    </div>
  );
}
