import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://pbnpgasypcopojclilbn.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_uu49GTwRTasFeTu8VHzNZA__BgvVHph";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;
