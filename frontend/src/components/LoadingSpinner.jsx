import './LoadingSpinner.css';

export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  return (
    <div className="spinner-wrapper">
      <div className={`spinner spinner-${size}`}>
        <div className="spinner-ring" />
      </div>
      {text && <p className="spinner-text">{text}</p>}
    </div>
  );
}
