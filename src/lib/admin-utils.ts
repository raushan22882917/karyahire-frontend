import { supabase } from '@/integrations/supabase/client';

/**
 * Create an admin user profile
 * This should only be used by existing admins or during initial setup
 */
export const createAdminUser = async (
  userId: string,
  email: string,
  fullName: string,
  phoneNumber?: string
) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .insert([
        {
          id: userId,
          email: email,
          full_name: fullName,
          role: 'admin',
          phone_number: phoneNumber,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating admin user:', error);
      return { data: null, error };
    }

    console.log('Admin user created successfully:', data);
    return { data, error: null };
  } catch (error) {
    console.error('Exception creating admin user:', error);
    return { data: null, error };
  }
};

/**
 * Update user role to admin
 * This should only be used by existing admins
 */
export const promoteToAdmin = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ 
        role: 'admin',
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error promoting user to admin:', error);
      return { data: null, error };
    }

    console.log('User promoted to admin successfully:', data);
    return { data, error: null };
  } catch (error) {
    console.error('Exception promoting user to admin:', error);
    return { data: null, error };
  }
};

/**
 * Demote admin user to candidate
 * This should only be used by existing admins
 */
export const demoteFromAdmin = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ 
        role: 'candidate',
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error demoting admin user:', error);
      return { data: null, error };
    }

    console.log('Admin user demoted successfully:', data);
    return { data, error: null };
  } catch (error) {
    console.error('Exception demoting admin user:', error);
    return { data: null, error };
  }
};

/**
 * Get all admin users
 */
export const getAllAdmins = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'admin')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admin users:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (error) {
    console.error('Exception fetching admin users:', error);
    return { data: null, error };
  }
};

/**
 * Check if a user is admin using database function
 */
export const checkIsAdmin = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .rpc('is_admin', { user_id: userId });

    if (error) {
      console.error('Error checking admin status:', error);
      return { data: false, error };
    }

    return { data: data || false, error: null };
  } catch (error) {
    console.error('Exception checking admin status:', error);
    return { data: false, error };
  }
};

/**
 * Get user role using database function
 */
export const getUserRole = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .rpc('get_user_role', { user_id: userId });

    if (error) {
      console.error('Error getting user role:', error);
      return { data: 'candidate', error };
    }

    return { data: data || 'candidate', error: null };
  } catch (error) {
    console.error('Exception getting user role:', error);
    return { data: 'candidate', error };
  }
};
