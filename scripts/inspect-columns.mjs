import fs from "fs";
import { createClient } from "@supabase/supabase-js";

const envFile = fs.readFileSync(".env", "utf8");
const env = {};
envFile.split("\n").forEach((line) => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = (match[2] || "").trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
    env[match[1]] = value;
  }
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

async function main() {
  const { data } = await supabase.from("tours").select("*").limit(1);
  console.log("ALL TOURS COLUMNS:\n", Object.keys(data[0]));

  const { data: dest } = await supabase.from("destinations").select("*").limit(1);
  console.log("\nALL DESTINATIONS COLUMNS:\n", Object.keys(dest[0]));

  // Also query PostgreSQL information_schema if possible via rpc or select
  // Or check each column data type by reading 1 sample
  console.log("\nSAMPLE TOUR VALUES & TYPES:");
  for (const [k, v] of Object.entries(data[0])) {
    console.log(`  ${k}: type=${typeof v}, isArray=${Array.isArray(v)}, sample=${JSON.stringify(v)?.slice(0, 50)}`);
  }
}

main().catch(console.error);
