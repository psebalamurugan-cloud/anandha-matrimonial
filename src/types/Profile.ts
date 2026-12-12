export interface MatrimonialProfile {
  id: string;
  fullName: string;
  dob: string;
  age: number;
  gender: 'Male' | 'Female';
  caste: string;
  education: string;
  employmentStatus: 'Employed' | 'Business / Self-Employed' | 'Not Working / Homemaker' | 'Student';
  occupation: string;
  salary: string;
  city: string;
  star: string;
  rasi: string;
  fatherName: string;
  motherName: string;
  siblings: string;
  familyType: 'Nuclear' | 'Joint';
  properties: string;
  expectations: string;
  photoUrl?: string;
  jathagamUrl?: string;
}
