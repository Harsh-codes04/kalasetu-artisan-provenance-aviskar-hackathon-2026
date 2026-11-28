
import { supabase } from './supabase';

export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('artisans')
    .select('id')
    .limit(1);

  if (error) {
    console.error('Supabase test:', error.message);
    return false;
  }

  console.log('Supabase connection successful:', data);
  return true;
}
