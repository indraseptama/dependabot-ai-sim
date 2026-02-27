import { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { updateSettings } from '../services/api';
import { formatDateFull } from '../utils/dates';

/**
 * Settings page using react-router-dom v5 useHistory.
 * 
 * Breaking in v6:
 * - useHistory() → useNavigate()
 * - history.replace() → navigate(path, { replace: true })
 */
export default function Settings() {
  const history = useHistory();
  const [config, setConfig] = useState({
    aiProvider: 'gemini',
    autoMerge: true,
    maxRetries: 3,
    branchPrefix: 'ai-upgrade/',
  });
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(config);
      setLastSaved(new Date());
      // Use history.replace — breaks in v6
      history.replace('/settings?saved=true');
    } catch (err) {
      alert('Failed to save: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn btn-ghost" onClick={() => history.goBack()}>
          ← Back
        </button>
        <h2>⚙️ AI Agent Settings</h2>
      </div>

      <div className="card">
        <div className="form-group">
          <label className="form-label">AI Provider</label>
          <select
            className="form-select"
            value={config.aiProvider}
            onChange={(e) => handleChange('aiProvider', e.target.value)}
          >
            <option value="gemini">Google Gemini</option>
            <option value="claude">Anthropic Claude</option>
            <option value="openai">OpenAI GPT-4</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Auto-Merge Passing PRs</label>
          <input
            type="checkbox"
            className="form-checkbox"
            checked={config.autoMerge}
            onChange={(e) => handleChange('autoMerge', e.target.checked)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Max Retries</label>
          <input
            type="number"
            className="form-input"
            min={1}
            max={10}
            value={config.maxRetries}
            onChange={(e) => handleChange('maxRetries', Number(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Branch Prefix</label>
          <input
            type="text"
            className="form-input"
            value={config.branchPrefix}
            onChange={(e) => handleChange('branchPrefix', e.target.value)}
          />
        </div>

        <div className="form-actions">
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : '💾 Save Settings'}
          </button>

          {lastSaved && (
            <span className="save-info">
              Last saved: {formatDateFull(lastSaved)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
