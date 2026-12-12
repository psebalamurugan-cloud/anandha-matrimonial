import React, { useState, useEffect } from 'react';
import type { MatrimonialProfile } from '../types/Profile';
import { translations, STARS_LIST, RASIS_LIST, type Language } from '../i18n/translations';
import { uploadMatrimonyFile } from '../lib/supabase';

interface Props {
  onSave: (data: Omit<MatrimonialProfile, 'id'>) => Promise<void> | void;
  editingProfile: MatrimonialProfile | null;
  onCancelEdit: () => void;
  lang: Language;
}

const initialForm: Omit<MatrimonialProfile, 'id'> = {
  fullName: '',
  dob: '',
  age: 25,
  gender: 'Male',
  caste: '',
  education: '',
  employmentStatus: 'Employed',
  occupation: '',
  salary: '',
  city: '',
  star: 'Ashwini',
  rasi: 'Mesham (Aries)',
  fatherName: '',
  motherName: '',
  siblings: '',
  familyType: 'Nuclear',
  properties: '',
  expectations: '',
  photoUrl: '',
  jathagamUrl: '',
};

function calculateAge(dobString: string): number {
  if (!dobString) return 25;
  const birthDate = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age > 0 ? age : 18;
}

export default function ProfileForm({ onSave, editingProfile, onCancelEdit, lang }: Props) {
  const [formData, setFormData] = useState(initialForm);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingJathagam, setUploadingJathagam] = useState(false);
  const [saving, setSaving] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    if (editingProfile) {
      const { id, ...rest } = editingProfile;
      setFormData(rest);
    } else {
      setFormData(initialForm);
    }
  }, [editingProfile]);

  const isUnemployed =
    formData.employmentStatus === 'Not Working / Homemaker' ||
    formData.employmentStatus === 'Student';

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (name === 'dob') {
      setFormData((prev) => ({
        ...prev,
        dob: value,
        age: calculateAge(value),
      }));
    } else if (name === 'employmentStatus') {
      const noJob = value === 'Not Working / Homemaker' || value === 'Student';
      setFormData((prev) => ({
        ...prev,
        employmentStatus: value as MatrimonialProfile['employmentStatus'],
        occupation: noJob ? 'Not Applicable' : prev.occupation === 'Not Applicable' ? '' : prev.occupation,
        salary: noJob ? 'Nil' : prev.salary === 'Nil' ? '' : prev.salary,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: name === 'age' ? Number(value) : value,
      }));
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'photoUrl' | 'jathagamUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      alert('Please select a valid JPEG or PNG image file.');
      e.target.value = '';
      return;
    }

    const isPhoto = field === 'photoUrl';
    try {
      if (isPhoto) setUploadingPhoto(true);
      else setUploadingJathagam(true);

      const publicUrl = await uploadMatrimonyFile(file, isPhoto ? 'photos' : 'jathagam');
      setFormData((prev) => ({ ...prev, [field]: publicUrl }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      alert(`Image upload error: ${msg}`);
    } finally {
      if (isPhoto) setUploadingPhoto(false);
      else setUploadingJathagam(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      setFormData(initialForm);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form-card no-print" onSubmit={handleSubmit}>
      <h2>{editingProfile ? t.editTitle : t.registerTitle}</h2>

      <div className="section-title">{t.secPersonal}</div>
      <div className="form-grid">
        <div className="form-group">
          <label>{t.fullName}</label>
          <input
            name="fullName"
            placeholder="e.g., Karthik Subramanian"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.dob}</label>
          <input
            name="dob"
            type="date"
            value={formData.dob}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.age}</label>
          <input
            name="age"
            type="number"
            min={18}
            max={90}
            value={formData.age}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.gender}</label>
          <select name="gender" value={formData.gender} onChange={handleChange}>
            <option value="Male">{t.male}</option>
            <option value="Female">{t.female}</option>
          </select>
        </div>

        <div className="form-group">
          <label>{t.caste}</label>
          <input
            name="caste"
            placeholder="e.g., Mudaliar, Vanniyar, Iyer, Nadar..."
            value={formData.caste}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.city}</label>
          <input
            name="city"
            placeholder="e.g., Chidambaram, Chennai"
            value={formData.city}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="section-title">{t.secCareer}</div>
      <div className="form-grid">
        <div className="form-group">
          <label>{t.education}</label>
          <input
            name="education"
            placeholder="e.g., B.E., M.Sc., MBA"
            value={formData.education}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.empStatus}</label>
          <select
            name="employmentStatus"
            value={formData.employmentStatus}
            onChange={handleChange}
          >
            <option value="Employed">{t.empEmployed}</option>
            <option value="Business / Self-Employed">{t.empBusiness}</option>
            <option value="Not Working / Homemaker">{t.empNoJob}</option>
            <option value="Student">{t.empStudent}</option>
          </select>
        </div>

        <div className="form-group">
          <label>{t.occupation}</label>
          <input
            name="occupation"
            placeholder="e.g., Software Engineer"
            value={formData.occupation}
            onChange={handleChange}
            disabled={isUnemployed}
            required={!isUnemployed}
          />
        </div>

        <div className="form-group">
          <label>{t.salary}</label>
          <input
            name="salary"
            placeholder="e.g., ₹8,50,000 / Annum"
            value={formData.salary}
            onChange={handleChange}
            disabled={isUnemployed}
            required={!isUnemployed}
          />
        </div>
      </div>

      <div className="section-title">{t.secHoroscope}</div>
      <div className="form-grid">
        <div className="form-group">
          <label>{t.star}</label>
          <select name="star" value={formData.star} onChange={handleChange}>
            {STARS_LIST.map((s) => (
              <option key={s.en} value={s.en}>
                {lang === 'ta' ? `${s.ta} (${s.en})` : s.en}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>{t.rasi}</label>
          <select name="rasi" value={formData.rasi} onChange={handleChange}>
            {RASIS_LIST.map((r) => (
              <option key={r.en} value={r.en}>
                {lang === 'ta' ? `${r.ta} (${r.en})` : r.en}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="section-title">{t.secFamily}</div>
      <div className="form-grid">
        <div className="form-group">
          <label>{t.fatherName}</label>
          <input
            name="fatherName"
            value={formData.fatherName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.motherName}</label>
          <input
            name="motherName"
            value={formData.motherName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.siblings}</label>
          <input
            name="siblings"
            placeholder="e.g., 1 Younger Sister (Married)"
            value={formData.siblings}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>{t.familyType}</label>
          <select name="familyType" value={formData.familyType} onChange={handleChange}>
            <option value="Nuclear">{t.nuclear}</option>
            <option value="Joint">{t.joint}</option>
          </select>
        </div>

        <div className="form-group full-width">
          <label>{t.properties}</label>
          <input
            name="properties"
            placeholder="e.g., Own House in Chidambaram, 2 Acres Land"
            value={formData.properties}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label>{t.expectations}</label>
          <textarea
            name="expectations"
            value={formData.expectations}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="section-title">{t.secAttachments}</div>
      <div className="form-grid">
        <div className="form-group">
          <label>{t.attachPhoto}</label>
          <div className="upload-box">
            <input
              type="file"
              accept="image/jpeg, image/png"
              disabled={uploadingPhoto}
              onChange={(e) => handleFileUpload(e, 'photoUrl')}
            />
            {uploadingPhoto && <small>Uploading photo to Supabase...</small>}
            {formData.photoUrl && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img src={formData.photoUrl} alt="Profile preview" className="upload-preview" />
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setFormData((prev) => ({ ...prev, photoUrl: '' }))}
                >
                  {t.removePhoto}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="form-group">
          <label>{t.attachJathagam}</label>
          <div className="upload-box">
            <input
              type="file"
              accept="image/jpeg, image/png"
              disabled={uploadingJathagam}
              onChange={(e) => handleFileUpload(e, 'jathagamUrl')}
            />
            {uploadingJathagam && <small>Uploading Jathagam to Supabase...</small>}
            {formData.jathagamUrl && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img src={formData.jathagamUrl} alt="Jathagam preview" className="upload-preview" />
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setFormData((prev) => ({ ...prev, jathagamUrl: '' }))}
                >
                  {t.removeJathagam}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving || uploadingPhoto || uploadingJathagam}
        >
          {saving ? 'Saving...' : editingProfile ? t.btnSave : t.btnCreate}
        </button>
        {editingProfile && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            {t.btnCancel}
          </button>
        )}
      </div>
    </form>
  );
}
