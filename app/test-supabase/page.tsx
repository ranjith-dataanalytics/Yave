
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../src/lib/supabase";

export default function TestSupabase() {
  const [message, setMessage] = useState("Connecting...");

  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .limit(5);

      if (error) {
        setMessage("Error: " + error.message);
      } else {
        setMessage("Connected! Products found: " + data.length);
      }
    }

    testConnection();
  }, []);

  return <main style={{ padding: 40 }}>{message}</main>;
}
