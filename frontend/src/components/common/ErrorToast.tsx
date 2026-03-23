interface Props {
  message: string
  onClose: () => void
}

export default function ErrorToast({ message, onClose }: Props) {
  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded-lg shadow-lg max-w-sm">
      <span className="text-red-300">!</span>
      <p className="text-sm flex-1">{message}</p>
      <button onClick={onClose} className="text-red-300 hover:text-white text-lg leading-none">
        &times;
      </button>
    </div>
  )
}
