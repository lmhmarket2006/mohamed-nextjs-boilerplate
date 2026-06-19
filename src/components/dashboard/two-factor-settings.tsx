"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/client";

export function TwoFactorSettings({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [totpUri, setTotpUri] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function enableTwoFactor() {
    setLoading(true);
    const result = await authClient.twoFactor.enable({ password });
    setLoading(false);

    if (result.error) {
      toast.error(result.error.message ?? "تعذر تفعيل المصادقة الثنائية");
      return;
    }

    setTotpUri(result.data?.totpURI ?? null);
    toast.success("امسح رمز QR في تطبيق المصادقة");
  }

  async function verifyTotp() {
    setLoading(true);
    const result = await authClient.twoFactor.verifyTotp({ code });
    setLoading(false);

    if (result.error) {
      toast.error(result.error.message ?? "رمز غير صحيح");
      return;
    }

    toast.success("تم تفعيل المصادقة الثنائية");
    setTotpUri(null);
    router.refresh();
  }

  async function disableTwoFactor() {
    setLoading(true);
    const result = await authClient.twoFactor.disable({ password });
    setLoading(false);

    if (result.error) {
      toast.error(result.error.message ?? "تعذر إيقاف المصادقة الثنائية");
      return;
    }

    toast.success("تم إيقاف المصادقة الثنائية");
    router.refresh();
  }

  if (enabled) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">المصادقة الثنائية مفعّلة على حسابك.</p>
        <div>
          <Label htmlFor="disable-password">كلمة المرور للتأكيد</Label>
          <Input
            id="disable-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <Button variant="outline" onClick={disableTwoFactor} loading={loading}>
          إيقاف المصادقة الثنائية
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        أضف طبقة أمان إضافية باستخدام تطبيق مثل Google Authenticator.
      </p>
      {!totpUri ? (
        <>
          <div>
            <Label htmlFor="enable-password">كلمة المرور</Label>
            <Input
              id="enable-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <Button onClick={enableTwoFactor} loading={loading}>
            تفعيل المصادقة الثنائية
          </Button>
        </>
      ) : (
        <>
          <p className="break-all text-xs text-muted-foreground">{totpUri}</p>
          <div>
            <Label htmlFor="totp-code">رمز التحقق</Label>
            <Input
              id="totp-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="123456"
            />
          </div>
          <Button onClick={verifyTotp} loading={loading}>
            تأكيد التفعيل
          </Button>
        </>
      )}
    </div>
  );
}
