require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createAdminUser() {
  try {
    console.log('Creating admin user...');

    // Create the user in auth.users
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: 'paul@wisern.com',
      password: 'letmesee',
      email_confirm: true,
      user_metadata: {
        full_name: 'Paul Admin'
      }
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      process.exit(1);
    }

    console.log('Auth user created:', authData.user.id);

    // Update the user profile to set role as admin
    const { error: profileError } = await supabase
      .from('user_profiles')
      .update({ role: 'admin' })
      .eq('id', authData.user.id);

    if (profileError) {
      console.error('Error updating user profile:', profileError);
      process.exit(1);
    }

    console.log('✓ Admin user created successfully!');
    console.log('Email: paul@wisern.com');
    console.log('Password: letmesee');
    console.log('Role: admin');

  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

createAdminUser();
