import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mzwbttijetrewzlsfopj.supabase.co"; 
const supabaseKey ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16d2J0dGlqZXRyZXd6bHNmb3BqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MTA1MzcsImV4cCI6MjA3MjQ4NjUzN30.kXYbmsus2gsgC_MvPevK4twf3l8L9kO82WeNcK6l3X8"; // store in .env
export const supabase = createClient(supabaseUrl, supabaseKey);
