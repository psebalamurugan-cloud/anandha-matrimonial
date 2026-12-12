import { useState } from 'react';
import type { MatrimonialProfile } from '../types/Profile';
import {
  translations,
  STARS_LIST,
  RASIS_LIST,
  localizeStar,
  localizeRasi,
  type Language,
} from '../i18n/translations';

interface Props {
  profiles: MatrimonialProfile[];
  onEdit: (profile: MatrimonialProfile) => void;
  onDelete: (id: string) => void;
  lang: Language;
}

export default function ProfileList({ profiles, onEdit, onDelete, lang }: Props) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterStar, setFilterStar] = useState('');
  const [filterRasi, setFilterRasi] = useState('');

  const [imageModal, setImageModal] = useState<{ title: string; imageUrl: string } | null>(null);
  const [biodataProfile, setBiodataProfile] = useState<MatrimonialProfile | null>(null);

  const t = translations[lang];

  const filteredProfiles = profiles.filter((p) => {
    const kw = searchKeyword.trim().toLowerCase();
    const matchesKeyword =
      !kw ||
      p.fullName.toLowerCase().includes(kw) ||
      p.caste.toLowerCase().includes(kw) ||
      p.city.toLowerCase().includes(kw);

    const matchesGender = !filterGender || p.gender === filterGender;
    const matchesStar = !filterStar || p.star === filterStar;
    const matchesRasi = !filterRasi || p.rasi === filterRasi;

    return matchesKeyword && matchesGender && matchesStar && matchesRasi;
  });

  const resetFilters = () => {
    setSearchKeyword('');
    setFilterGender('');
    setFilterStar('');
    setFilterRasi('');
  };

  return (
    <div>
      {/* Search & Match Filter Bar */}
      <div className="filter-bar no-print">
        <h3>{t.searchHeading}</h3>
        <div className="filter-grid">
          <input
            type="text"
            placeholder={t.filterKeyword}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />

          <select value={filterGender} onChange={(e) => setFilterGender(e.target.value)}>
            <option value="">{t.filterGenderAll}</option>
            <option value="Male">{t.male}</option>
            <option value="Female">{t.female}</option>
          </select>

          <select value={filterStar} onChange={(e) => setFilterStar(e.target.value)}>
            <option value="">{t.filterStarAll}</option>
            {STARS_LIST.map((s) => (
              <option key={s.en} value={s.en}>
                {lang === 'ta' ? s.ta : s.en}
              </option>
            ))}
          </select>

          <select value={filterRasi} onChange={(e) => setFilterRasi(e.target.value)}>
            <option value="">{t.filterRasiAll}</option>
            {RASIS_LIST.map((r) => (
              <option key={r.en} value={r.en}>
                {lang === 'ta' ? r.ta : r.en}
              </option>
            ))}
          </select>

          <button type="button" className="btn btn-secondary" onClick={resetFilters}>
            {t.btnResetFilters}
          </button>
        </div>
      </div>

      {/* Profiles Header */}
      <div className="profiles-header no-print">
        <h2>
          {t.registeredProfiles} ({filteredProfiles.length} / {profiles.length})
        </h2>
      </div>

      {filteredProfiles.length === 0 ? (
        <div className="form-card no-print" style={{ textAlign: 'center', color: '#6b7280' }}>
          {t.noProfiles}
        </div>
      ) : (
        <div className="profiles-grid no-print">
          {filteredProfiles.map((profile) => (
            <div className="profile-card" key={profile.id}>
              <div>
                <div className="card-top">
                  <div className="card-profile-header">
                    {profile.photoUrl ? (
                      <img
                        src={profile.photoUrl}
                        alt={profile.fullName}
                        className="avatar-thumb"
                        style={{ cursor: 'pointer' }}
                        onClick={() =>
                          setImageModal({
                            title: `${profile.fullName} - Photo`,
                            imageUrl: profile.photoUrl!,
                          })
                        }
                      />
                    ) : (
                      <div className="avatar-placeholder">
                        {profile.fullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3>{profile.fullName}</h3>
                      <small style={{ color: '#6b7280', display: 'block' }}>
                        DOB: {profile.dob || 'N/A'} ({profile.age} {t.yrs})
                      </small>
                      <small style={{ color: '#7a1233', fontWeight: 600 }}>
                        {profile.caste} • {profile.city}
                      </small>
                    </div>
                  </div>
                  <span className="badge">
                    {profile.gender === 'Male' ? t.male : t.female}
                  </span>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <strong>{t.education.replace(' *', '')}:</strong> {profile.education}
                  </div>
                  <div className="info-row">
                    <strong>{t.empStatus.replace(' *', '')}:</strong> {profile.employmentStatus}
                  </div>
                  {profile.employmentStatus !== 'Not Working / Homemaker' &&
                    profile.employmentStatus !== 'Student' && (
                      <>
                        <div className="info-row">
                          <strong>{t.occupation}:</strong> {profile.occupation}
                        </div>
                        <div className="info-row">
                          <strong>{t.salary}:</strong> {profile.salary}
                        </div>
                      </>
                    )}

                  <div className="astro-box">
                    <div>
                      <strong>{t.star}:</strong> {localizeStar(profile.star, lang)}
                    </div>
                    <div>
                      <strong>{t.rasi}:</strong> {localizeRasi(profile.rasi, lang)}
                    </div>
                    {profile.jathagamUrl && (
                      <div className="jathagam-preview-bar">
                        <span>{t.jathagamAttached}</span>
                        <button
                          type="button"
                          className="btn-link"
                          onClick={() =>
                            setImageModal({
                              title: `${profile.fullName} - Jathagam`,
                              imageUrl: profile.jathagamUrl!,
                            })
                          }
                        >
                          {t.viewImage}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="family-box">
                    <div className="info-row">
                      <strong>{t.fatherName.replace(' *', '')}:</strong> {profile.fatherName}
                    </div>
                    <div className="info-row">
                      <strong>{t.motherName.replace(' *', '')}:</strong> {profile.motherName}
                    </div>
                    <div className="info-row">
                      <strong>{t.familyType}:</strong>{' '}
                      {profile.familyType === 'Nuclear' ? t.nuclear : t.joint}
                      {profile.siblings ? ` • ${profile.siblings}` : ''}
                    </div>
                    {profile.properties && (
                      <div className="info-row">
                        <strong>{t.properties}:</strong> {profile.properties}
                      </div>
                    )}
                  </div>

                  {profile.expectations && (
                    <div className="expectations-box">
                      <strong>{t.expectations}:</strong> {profile.expectations}
                    </div>
                  )}
                </div>
              </div>

              <div className="card-footer">
                <button
                  className="btn btn-biodata"
                  onClick={() => setBiodataProfile(profile)}
                >
                  {t.btnBiodata}
                </button>
                <button className="btn btn-edit" onClick={() => onEdit(profile)}>
                  {t.btnEdit}
                </button>
                <button className="btn btn-delete" onClick={() => onDelete(profile.id)}>
                  {t.btnDelete}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Image Preview Modal */}
      {imageModal && (
        <div className="modal-backdrop no-print" onClick={() => setImageModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '0.75rem', color: '#7a1233' }}>{imageModal.title}</h3>
            <img src={imageModal.imageUrl} alt={imageModal.title} />
            <div>
              <button className="btn btn-primary" onClick={() => setImageModal(null)}>
                {t.closePreview}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable / PDF Marriage Biodata Modal */}
      {biodataProfile && (
        <div className="modal-backdrop" onClick={() => setBiodataProfile(null)}>
          <div
            className="biodata-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="biodata-toolbar no-print">
              <button className="btn btn-primary" onClick={() => window.print()}>
                {t.printBiodata}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setBiodataProfile(null)}
              >
                {t.closePreview}
              </button>
            </div>

            <div className="biodata-sheet" id="printable-biodata">
              <div className="biodata-header">
                <h2>{t.appTitle}</h2>
                <p>{t.biodataHeader}</p>
              </div>

              <div className="biodata-top-section">
                <table className="biodata-table">
                  <tbody>
                    <tr>
                      <th>{t.fullName.replace(' *', '')}</th>
                      <td><strong>{biodataProfile.fullName}</strong></td>
                    </tr>
                    <tr>
                      <th>{t.dob.replace(' *', '')} / {t.age}</th>
                      <td>{biodataProfile.dob} ({biodataProfile.age} {t.yrs})</td>
                    </tr>
                    <tr>
                      <th>{t.gender}</th>
                      <td>{biodataProfile.gender === 'Male' ? t.male : t.female}</td>
                    </tr>
                    <tr>
                      <th>{t.caste.replace(' *', '')}</th>
                      <td>{biodataProfile.caste}</td>
                    </tr>
                    <tr>
                      <th>{t.star}</th>
                      <td>{localizeStar(biodataProfile.star, lang)}</td>
                    </tr>
                    <tr>
                      <th>{t.rasi}</th>
                      <td>{localizeRasi(biodataProfile.rasi, lang)}</td>
                    </tr>
                    <tr>
                      <th>{t.city.replace(' *', '')}</th>
                      <td>{biodataProfile.city}</td>
                    </tr>
                  </tbody>
                </table>

                {biodataProfile.photoUrl && (
                  <div className="biodata-photo-box">
                    <img src={biodataProfile.photoUrl} alt={biodataProfile.fullName} />
                  </div>
                )}
              </div>

              <h4 className="biodata-sec-heading">{t.secCareer}</h4>
              <table className="biodata-table">
                <tbody>
                  <tr>
                    <th>{t.education.replace(' *', '')}</th>
                    <td>{biodataProfile.education}</td>
                  </tr>
                  <tr>
                    <th>{t.empStatus.replace(' *', '')}</th>
                    <td>{biodataProfile.employmentStatus}</td>
                  </tr>
                  <tr>
                    <th>{t.occupation}</th>
                    <td>{biodataProfile.occupation || 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>{t.salary}</th>
                    <td>{biodataProfile.salary || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>

              <h4 className="biodata-sec-heading">{t.secFamily}</h4>
              <table className="biodata-table">
                <tbody>
                  <tr>
                    <th>{t.fatherName.replace(' *', '')}</th>
                    <td>{biodataProfile.fatherName}</td>
                  </tr>
                  <tr>
                    <th>{t.motherName.replace(' *', '')}</th>
                    <td>{biodataProfile.motherName}</td>
                  </tr>
                  <tr>
                    <th>{t.familyType}</th>
                    <td>{biodataProfile.familyType === 'Nuclear' ? t.nuclear : t.joint}</td>
                  </tr>
                  <tr>
                    <th>{t.siblings}</th>
                    <td>{biodataProfile.siblings || 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>{t.properties}</th>
                    <td>{biodataProfile.properties || 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>{t.expectations}</th>
                    <td>{biodataProfile.expectations || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>

              {biodataProfile.jathagamUrl && (
                <div className="biodata-jathagam-box">
                  <h4 className="biodata-sec-heading">{t.secHoroscope}</h4>
                  <img src={biodataProfile.jathagamUrl} alt="Jathagam Chart" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
