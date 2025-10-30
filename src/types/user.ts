export interface StudentProfile {
  // Basic Information
  full_name: string;
  email: string;
  phone_number?: string;
  gender?: 'Male' | 'Female' | 'Other';
  date_of_birth?: string; // YYYY-MM-DD
  profile_picture?: string; // URL
  location?: {
    city: string;
    state: string;
    country: string;
  };
  user_type: 'student' | 'admin';

  // Educational Details
  education: {
    current_education_level?: 'High School' | 'Undergraduate' | 'Postgraduate';
    college_name?: string;
    college_city?: string;
    degree?: string; // e.g., B.Tech, BBA, BA
    stream?: string; // e.g., Computer Science, Finance
    year_of_graduation?: number;
    current_cgpa?: number;
  };

  // Project & Skills
  projects?: {
    title: string;
    description: string;
    link?: string;
  }[];
  skills?: string[];
  certifications?: {
    name: string;
    issuer: string;
    date: string; // YYYY-MM
    link?: string;
  }[];

  // Internship/Experience
  internship_experience?: {
    company: string;
    role: string;
    duration: string;
    description: string;
  }[];
  freelance_projects?: any[]; // Define further if needed

  // Other Info
  resume_link?: string;
  linkedin_profile?: string;
  github_profile?: string;
  portfolio_link?: string;

  // Preferences
  preferences?: {
    job_interest_areas?: string[];
    preferred_job_type?: ('internship' | 'part-time' | 'remote')[];
    preferred_location?: string[];
    willing_to_relocate?: boolean;
    available_from?: string; // YYYY-MM-DD
    expected_stipend_range?: [number, number];
  };
}

export interface ProfessionalProfile {
  // Basic Information
  full_name: string;
  email: string;
  phone_number?: string;
  gender?: 'Male' | 'Female' | 'Other';
  date_of_birth?: string; // YYYY-MM-DD
  profile_picture?: string; // URL
  location?: {
    city: string;
    state: string;
    country: string;
  };
  user_type: 'professional' | 'admin';

  // Education (simplified)
  education: {
    highest_qualification?: string;
    degree?: string;
    university?: string;
    graduation_year?: number;
  };

  // Work Experience
  work_experience: {
    total_experience_years?: number;
    previous_companies?: {
      name: string;
      role: string;
      duration: string; // e.g., '2 years 3 months'
      location: string;
      description: string;
    }[];
    current_company?: {
      name: string;
      position: string;
      start_date: string; // YYYY-MM-DD
    };
    notice_period?: string; // e.g., '1 month'
    current_salary?: number; // Annual
    expected_salary?: number; // Annual
    employment_type?: 'Full-Time' | 'Freelance' | 'Contract';
  };

  // Professional Details
  skills?: {
    name: string;
    proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  }[];
  certifications?: {
    name: string;
    issuer: string;
    date: string; // YYYY-MM
    link?: string;
  }[];
  achievements?: string[];
  leadership_experience?: string;

  // Profiles & Documents
  resume_link?: string;
  linkedin_profile?: string;
  github_profile?: string;
  portfolio_link?: string;
  
  // Job Preferences
  job_preferences?: {
    preferred_role?: string;
    preferred_industry?: string;
    preferred_location?: string[];
    remote_work_preference?: 'None' | 'Hybrid' | 'Full Remote';
    open_to_relocation?: boolean;
    desired_companies?: string[];
    job_alerts_opt_in?: boolean;
  };
}

// Optional/Advanced Attributes (for both)
export interface AdvancedProfileInfo {
  languages_known?: string[];
  soft_skills?: string[];
  personality_traits?: string; // e.g., MBTI
  preferred_work_environment?: ('startup' | 'MNC' | 'hybrid')[];
  referral_code?: string;
}

// Admin Profile Interface
export interface AdminProfile {
  // Basic Information
  full_name: string;
  email: string;
  phone_number?: string;
  profile_picture?: string; // URL
  user_type: 'admin';

  // Admin Specific
  admin_level: 'super_admin' | 'admin' | 'moderator';
  permissions: string[];
  last_login?: string;
  created_at: string;
}

// A discriminated union for user profiles
export type UserProfile = (StudentProfile | ProfessionalProfile | AdminProfile) & Partial<AdvancedProfileInfo>; 

    country: string;

  };

  user_type: 'professional';



  // Education (simplified)

  education: {

    highest_qualification?: string;

    degree?: string;

    university?: string;

    graduation_year?: number;

  };



  // Work Experience

  work_experience: {

    total_experience_years?: number;

    previous_companies?: {

      name: string;

      role: string;

      duration: string; // e.g., '2 years 3 months'

      location: string;

      description: string;

    }[];

    current_company?: {

      name: string;

      position: string;

      start_date: string; // YYYY-MM-DD

    };

    notice_period?: string; // e.g., '1 month'

    current_salary?: number; // Annual

    expected_salary?: number; // Annual

    employment_type?: 'Full-Time' | 'Freelance' | 'Contract';

  };



  // Professional Details

  skills?: {

    name: string;

    proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

  }[];

  certifications?: {

    name: string;

    issuer: string;

    date: string; // YYYY-MM

    link?: string;

  }[];

  achievements?: string[];

  leadership_experience?: string;



  // Profiles & Documents

  resume_link?: string;

  linkedin_profile?: string;

  github_profile?: string;

  portfolio_link?: string;

  

  // Job Preferences

  job_preferences?: {

    preferred_role?: string;

    preferred_industry?: string;

    preferred_location?: string[];

    remote_work_preference?: 'None' | 'Hybrid' | 'Full Remote';

    open_to_relocation?: boolean;

    desired_companies?: string[];

    job_alerts_opt_in?: boolean;

  };

}



// Optional/Advanced Attributes (for both)

export interface AdvancedProfileInfo {

  languages_known?: string[];

  soft_skills?: string[];

  personality_traits?: string; // e.g., MBTI

  preferred_work_environment?: ('startup' | 'MNC' | 'hybrid')[];

  referral_code?: string;

}



// A discriminated union for user profiles

export type UserProfile = (StudentProfile | ProfessionalProfile) & Partial<AdvancedProfileInfo>; 