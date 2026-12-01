// Message temporaire en bas de l'écran (le minuteur est géré dans App.jsx)
export default function Toast({ message }) {
  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}
