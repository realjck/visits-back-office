import { useState } from 'react';
import { decryptApiUrl, ENCRYPTED_API_URL } from '../apiConfig';
import './PasswordGate.css';

/** Asks for the dashboard password and passes the decrypted API URL to onUnlock. */
export default function PasswordGate({ onUnlock }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!ENCRYPTED_API_URL) {
    return <div className='password-gate'>Missing REACT_APP_ENCRYPTED_API_URL (see README).</div>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onUnlock(await decryptApiUrl(ENCRYPTED_API_URL, password));
    } catch {
      setError('wrong password');
      setBusy(false);
    }
  };

  return (
    <form className='password-gate' onSubmit={handleSubmit}>
      <input
        type='password'
        placeholder='password'
        autoFocus
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type='submit' disabled={busy || !password}>
        {busy ? '...' : 'enter'}
      </button>
      {error && <div className='password-gate-error'>{error}</div>}
    </form>
  );
}
