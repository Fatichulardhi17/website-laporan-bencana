"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type StaffAccessState = "loading" | "signed-out" | "denied" | "staff";

export interface StaffAccess {
  state: StaffAccessState;
  userId: string | null;
  fullName: string | null;
}

const INITIAL: StaffAccess = {
  state: "loading",
  userId: null,
  fullName: null,
};

export function useStaffAccess(): StaffAccess {
  const router = useRouter();
  const [access, setAccess] = useState<StaffAccess>(INITIAL);

  useEffect(() => {
    let active = true;

    async function check() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setAccess({ state: "signed-out", userId: null, fullName: null });
        router.replace("/login?next=%2Fadmin");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      const isStaff =
        profile?.role === "admin" || profile?.role === "responder";

      setAccess({
        state: isStaff ? "staff" : "denied",
        userId: user.id,
        fullName: profile?.full_name ?? null,
      });
    }

    check();

    return () => {
      active = false;
    };
  }, [router]);

  return access;
}
