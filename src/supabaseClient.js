import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nfzexlaksumfzxjrwryk.supabase.co";

const supabaseAnonKey =
  "sb_publishable__kxnSOjq7zelpOcjmjq9YA_CsvDRElc";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);