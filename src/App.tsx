import { useState, useEffect, useCallback } from 'react';
import type { MatrimonialProfile } from './types/Profile';
import ProfileForm from './components/ProfileForm';
import ProfileList from './components/ProfileList';
import { translations, type Language } from './i18n/translations';
import { supabase } from './lib/supabase';
import './App.css';

interface ProfileRow {
  id: string;
  full_name: string;
  dob: string;
  age: number;
  gender: 'Male' | 'Female';
  caste: string;
  education: string;
  employment_status: MatrimonialProfile['employmentStatus'];
  occupation: string;
  salary: string;
  city: string;
  star: string;
  rasi: string;
  father_name: string;
  mother_name: string;
  siblings: string;
  family_type: 'Nuclear' | 'Joint';
  properties: string;
  expectations: string;
  photo_url?: string;
  jathagam_url?: string;
}

function mapRowToProfile(row: ProfileRow): MatrimonialProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    dob: row.dob,
    age: row.age,
    gender: row.gender,
    caste: row.caste,
    education: row.education,
    employmentStatus: row.employment_status,
    occupation: row.occupation,
    salary: row.salary,
    city: row.city,
    star: row.star,
    rasi: row.rasi,
    fatherName: row.father_name,
    motherName: row.mother_name,
    siblings: row.siblings || '',
    familyType: row.family_type || 'Nuclear',
    properties: row.properties || '',
    expectations: row.expectations || '',
    photoUrl: row.photo_url || '',
    jathagamUrl: row.jathagam_url || '',
  };
}

function mapProfileToRow(profile: Omit<MatrimonialProfile, 'id'>) {
  return {
    full_name: profile.fullName,
    dob: profile.dob,
    age: profile.age,
    gender: profile.gender,
    caste: profile.caste,
    education: profile.education,
    employment_status: profile.employmentStatus,
    occupation: profile.occupation,
    salary: profile.salary,
    city: profile.city,
    star: profile.star,
    rasi: profile.rasi,
    father_name: profile.fatherName,
    mother_name: profile.motherName,
    siblings: profile.siblings,
    family_type: profile.familyType,
    properties: profile.properties,
    expectations: profile.expectations,
    photo_url: profile.photoUrl || '',
    jathagam_url: profile.jathagamUrl || '',
  };
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang];

  const [profiles, setProfiles] = useState<MatrimonialProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingProfile, setEditingProfile] = useState<MatrimonialProfile | null>(null);

  const fetchProfiles = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching profiles:', error.message);
    } else if (data) {
      setProfiles((data as ProfileRow[]).map(mapRowToProfile));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProfiles();

    const channel = supabase
      .channel('public:profiles')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          fetchProfiles();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProfiles]);

  const handleSaveProfile = async (profileData: Omit<MatrimonialProfile, 'id'>) => {
    const payload = mapProfileToRow(profileData);

    if (editingProfile) {
      const { error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', editingProfile.id);

      if (error) {
        alert(`Update failed: ${error.message}`);
        return;
      }
      setEditingProfile(null);
    } else {
      const { error } = await supabase.from('profiles').insert([payload]);

      if (error) {
        alert(`Create failed: ${error.message}`);
        return;
      }
    }

    await fetchProfiles();
  };

  const handleEditClick = (profile: MatrimonialProfile) => {
    setEditingProfile(profile);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProfile = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      const { error } = await supabase.from('profiles').delete().eq('id', id);

      if (error) {
        alert(`Delete failed: ${error.message}`);
        return;
      }
      if (editingProfile?.id === id) setEditingProfile(null);
      await fetchProfiles();
    }
  };

  return (
    <div>
      <header className="app-header no-print">
        <div className="lang-toggle-bar">
          <button
            type="button"
            className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => setLang('en')}
          >
            English
          </button>
          <button
            type="button"
            className={`lang-btn ${lang === 'ta' ? 'active' : ''}`}
            onClick={() => setLang('ta')}
          >
            தமிழ்
          </button>
        </div>
        <h1>{t.appTitle}</h1>
        <p>{t.appSubtitle}</p>
      </header>

      <main className="container">
        <ProfileForm
          onSave={handleSaveProfile}
          editingProfile={editingProfile}
          onCancelEdit={() => setEditingProfile(null)}
          lang={lang}
        />

        {loading ? (
          <div className="form-card" style={{ textAlign: 'center' }}>
            Loading live profiles...
          </div>
        ) : (
          <ProfileList
            profiles={profiles}
            onEdit={handleEditClick}
            onDelete={handleDeleteProfile}
            lang={lang}
          />
        )}
      </main>
    </div>
  );
}
