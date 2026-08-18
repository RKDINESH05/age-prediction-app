import { useRef, useState } from 'react';
import { UploadCloud, ImageIcon, Trash2, FileImage } from 'lucide-react';

const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_MB = 10;

export default function ImageUploader({ file, preview, dimensions, onFileSelect, onError, onRemove }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function validate(f) {
    if (!ACCEPTED.includes(f.type)) {
      onError('invalid');
      return false;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      onError('size');
      return false;
    }
    return true;
  }

  function handleFile(f) {
    if (f && validate(f)) onFileSelect(f);
  }

  function onInputChange(e) {
    handleFile(e.target.files[0]);
    e.target.value = '';
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }

  const displayDimensions = dimensions || null;

  return (
    <div className="uploader-panel">
      <p className="panel-label">Input Image</p>

      {!preview ? (
        <div
          className={`drop-zone ${dragging ? 'drop-zone--active' : ''}`}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          role="button"
          tabIndex={0}
          aria-label="Upload face image"
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current.click()}
        >
          <div className="drop-zone-icon">
            <UploadCloud size={32} />
          </div>
          <p className="drop-zone-title">Upload Face Image</p>
          <p className="drop-zone-sub">Drag &amp; drop or <span className="browse-link">click to browse</span></p>
          <p className="drop-zone-hint">JPG, JPEG or PNG</p>
        </div>
      ) : (
        <div className="preview-container">
          <img src={preview} alt="Selected face for age prediction" className="preview-image" />

          <div className="file-meta">
            <div className="file-meta-item">
              <FileImage size={15} />
              <span>{file?.name || 'Uploaded image'}</span>
            </div>
            {displayDimensions && (
              <div className="file-meta-item">
                <span className="meta-divider" />
                <span>{displayDimensions}</span>
              </div>
            )}
          </div>

          <div className="preview-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => inputRef.current.click()}>
              <ImageIcon size={14} />
              Change Image
            </button>
            <button className="btn btn-ghost btn-sm" onClick={onRemove}>
              <Trash2 size={14} />
              Remove Image
            </button>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png"
        onChange={onInputChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
    </div>
  );
}
